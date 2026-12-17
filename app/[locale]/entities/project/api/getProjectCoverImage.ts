import 'server-only';
import {cache} from 'react';
import {unstable_cache} from 'next/cache';
import {connection} from 'next/server';
import {getTranslations} from 'next-intl/server';
import {prisma} from '@/app/[locale]/shared/lib/db/prisma';
import {getProjectCover} from '../model/getProjectCover';
import {projectImageUrl} from '../model/projectImageUrl';

const readCachedCoverRecord = unstable_cache(
  async (contentKey: string) =>
    prisma.project.findFirst({
      where: {contentKey, publicationStatus: 'published'},
      select: {id: true, media: true, coverMediaId: true, coverPosition: true},
    }),
  ['public-project-cover-v1'],
  {revalidate: 300, tags: ['projects', 'project-images']},
);

// Одна серверная обложка для разных блоков. Повторное использование на странице
// не создаёт второй запрос: React cache действует в пределах рендера, unstable_cache — между запросами.
export const getProjectCoverImage = cache(async (contentKey: string) => {
  await connection();
  const record = await readCachedCoverRecord(contentKey);
  if (!record) return null;
  const cover = getProjectCover(record);
  const t = await getTranslations('projects');
  return {url: projectImageUrl(record.id, cover.id), alt: t(`${contentKey}.media.${cover.contentKey}.alt`), position: record.coverPosition};
});
