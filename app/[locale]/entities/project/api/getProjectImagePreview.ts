import 'server-only';
import sharp from 'sharp';
import {unstable_cache} from 'next/cache';
import {createHash} from 'node:crypto';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {prisma} from '@/app/[locale]/shared/lib/db/prisma';
import {site} from '@/app/[locale]/shared/config/site';
import {getVisibleProjectSections, parseProjectSections} from '../model/projectSections';

// Все кадры одного проекта используют одну короткую запись в серверном кеше.
// Не кешируем секреты. После смены публикации кеш истечёт не позднее чем через минуту.
const readPublicImages = unstable_cache(async (id: string) => {
  const project = await prisma.project.findFirst({where: {id, publicationStatus: 'published'}, select: {
    media: true, sections: true, coverMediaId: true,
  }});
  if (!project) return null;
  const sections = parseProjectSections(project.sections ?? undefined, project.media);
  const allowed = new Set(getVisibleProjectSections({sections, media: project.media}).flatMap((section) => section.media.map((image) => image.id)));
  const coverId = project.coverMediaId ?? project.media[0]?.id;
  if (coverId) allowed.add(coverId);
  return project.media.filter((image) => allowed.has(image.id));
}, ['public-project-image-library-v1'], {revalidate: 60, tags: ['project-images', 'projects']});

const MAX_SOURCE_BYTES = 32 * 1024 * 1024;
const MAX_CACHE_BYTES = 48 * 1024 * 1024;
const MAX_CACHE_ITEMS = 100;
const DISK_CACHE_DIR = path.join(os.tmpdir(), 'art-verbitsky-preview-v1');

type CacheState = {
  memory: Map<string, Buffer>;
  memoryBytes: number;
  inFlight: Map<string, Promise<Buffer>>;
  dirReady: Promise<void> | null;
};

const globalCache = globalThis as unknown as {__projectImagePreviewCache?: CacheState};
const cacheState: CacheState = globalCache.__projectImagePreviewCache ?? {
  memory: new Map(),
  memoryBytes: 0,
  inFlight: new Map(),
  dirReady: null,
};
globalCache.__projectImagePreviewCache = cacheState;

function getMemoryCached(key: string): Buffer | null {
  const hit = cacheState.memory.get(key);
  if (!hit) return null;
  // Обновляем позицию для LRU.
  cacheState.memory.delete(key);
  cacheState.memory.set(key, hit);
  return hit;
}

function setMemoryCached(key: string, buffer: Buffer) {
  if (buffer.length > MAX_CACHE_BYTES / 4) return;
  const existing = cacheState.memory.get(key);
  if (existing) {
    cacheState.memoryBytes -= existing.length;
    cacheState.memory.delete(key);
  }
  cacheState.memory.set(key, buffer);
  cacheState.memoryBytes += buffer.length;
  while (cacheState.memoryBytes > MAX_CACHE_BYTES || cacheState.memory.size > MAX_CACHE_ITEMS) {
    const oldestKey = cacheState.memory.keys().next().value;
    if (!oldestKey) break;
    const oldest = cacheState.memory.get(oldestKey);
    cacheState.memory.delete(oldestKey);
    if (oldest) cacheState.memoryBytes -= oldest.length;
  }
}

async function readDiskCached(key: string): Promise<Buffer | null> {
  try {
    return await readFile(path.join(DISK_CACHE_DIR, `${key}.webp`));
  } catch {
    return null;
  }
}

async function writeDiskCached(key: string, buffer: Buffer) {
  try {
    if (!cacheState.dirReady) {
      cacheState.dirReady = mkdir(DISK_CACHE_DIR, {recursive: true}).then(() => undefined);
    }
    await cacheState.dirReady;
    await writeFile(path.join(DISK_CACHE_DIR, `${key}.webp`), buffer);
  } catch {
    // Дисковый кеш — необязательное ускорение; ошибка записи не ломает выдачу.
  }
}

async function buildPreview(imageUrl: string): Promise<Buffer> {
  let source: Buffer;
  if (/^\/projects\/[a-zA-Z0-9/_-]+\.(webp|png|jpe?g|avif)$/.test(imageUrl)) {
    source = await readFile(path.join(process.cwd(), 'public', imageUrl));
    if (source.length > MAX_SOURCE_BYTES) throw new Error('PROJECT_IMAGE_TOO_LARGE');
  } else {
    const url = new URL(imageUrl);
    if (url.protocol !== 'https:' || url.hostname !== site.blobHost ||
      url.port || url.username || url.password || url.search || url.hash || !url.pathname.startsWith('/projects/')) {
      throw new Error('PROJECT_IMAGE_SOURCE_INVALID');
    }
    const response = await fetch(url, {redirect: 'error', signal: AbortSignal.timeout(20000)});
    if (!response.ok || !response.body || Number(response.headers.get('content-length')) > MAX_SOURCE_BYTES) {
      throw new Error('PROJECT_IMAGE_UNAVAILABLE');
    }
    const reader = response.body.getReader();
    const parts: Uint8Array[] = [];
    let length = 0;
    try {
      while (true) {
        const {value, done} = await reader.read();
        if (done) break;
        length += value.byteLength;
        if (length > MAX_SOURCE_BYTES) throw new Error('PROJECT_IMAGE_TOO_LARGE');
        parts.push(value);
      }
    } finally {
      await reader.cancel();
    }
    source = Buffer.concat(parts);
  }

  // Fast-path: если в Blob уже лежит чистый WebP <= 2560px без EXIF/поворота,
  // отдаём его без повторного прогона sharp (0 мс CPU на Vercel Lambda и без раздувания файла).
  const instance = sharp(source, {limitInputPixels: 100000000});
  const meta = await instance.metadata();
  const isCleanWebp =
    meta.format === 'webp' &&
    typeof meta.width === 'number' &&
    typeof meta.height === 'number' &&
    meta.width <= 2560 &&
    meta.height <= 2560 &&
    !meta.exif &&
    !meta.xmp &&
    !meta.iptc &&
    (!meta.orientation || meta.orientation === 1);

  if (isCleanWebp) return source;

  // Иначе перекодируем в качественную web-версию без EXIF и метаданных.
  // effort: 2 в ~3 раза быстрее на 1-vCPU serverless-инстансах Vercel при том же визуальном качестве.
  return instance
    .rotate()
    .resize({width: 2560, height: 2560, fit: 'inside', withoutEnlargement: true})
    .webp({quality: 86, effort: 2})
    .toBuffer();
}

// URL берём только из проверенной записи БД. Никакого ?url= и произвольных прокси-запросов.
// Параллельные запросы одного кадра дедуплицируются, а готовый WebP кешируется в памяти и tmpdir.
export async function getProjectImagePreview(projectId: string, imageId: string) {
  const image = (await readPublicImages(projectId))?.find((item) => item.id === imageId);
  if (!image) return null;

  const cacheKey = createHash('sha256').update(image.url).digest('hex');
  const memHit = getMemoryCached(cacheKey);
  if (memHit) return memHit;

  const diskHit = await readDiskCached(cacheKey);
  if (diskHit) {
    setMemoryCached(cacheKey, diskHit);
    return diskHit;
  }

  const pending = cacheState.inFlight.get(cacheKey);
  if (pending) return pending;

  const task = buildPreview(image.url)
    .then((buffer) => {
      setMemoryCached(cacheKey, buffer);
      void writeDiskCached(cacheKey, buffer);
      return buffer;
    })
    .finally(() => {
      cacheState.inFlight.delete(cacheKey);
    });

  cacheState.inFlight.set(cacheKey, task);
  return task;
}
