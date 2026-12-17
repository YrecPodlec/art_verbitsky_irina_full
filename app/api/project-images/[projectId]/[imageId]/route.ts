import {getProjectImagePreview} from '@/app/[locale]/entities/project/api/getProjectImagePreview';

export const runtime = 'nodejs';
type Context = {params: Promise<{projectId: string; imageId: string}>};

// Публичный endpoint отдаёт только web-превью опубликованных материалов.
export async function GET(request: Request, {params}: Context) {
  const {projectId, imageId} = await params;
  const url = new URL(request.url);
  if (!/^[a-f\d]{24}$/i.test(projectId) || !/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,99}$/.test(imageId) || url.search) return new Response(null, {status: 400});
  // Усложняем вставку превью на чужие сайты; это не защита от серверного скачивания.
  if (request.headers.get('sec-fetch-site') === 'cross-site') return new Response(null, {status: 403});
  try {
    const image = await getProjectImagePreview(projectId, imageId);
    if (!image) return new Response(null, {status: 404});
    return new Response(new Uint8Array(image), {headers: {
      'Content-Type': 'image/webp',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
      'Content-Disposition': 'inline; filename="project-preview.webp"',
      'Cross-Origin-Resource-Policy': 'same-origin',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex, noimageindex',
    }});
  } catch {
    console.error('PROJECT_IMAGE_PREVIEW_FAILED');
    return new Response(null, {status: 503, headers: {'Cache-Control': 'no-store'}});
  }
}
