import 'dotenv/config';
import assert from 'node:assert/strict';
import sharp from 'sharp';

// Не создаём проекты и не сохраняем настройки. PATCH ниже заведомо невалидны
// или имеют старую версию: проверяем защиту, а не редактируем реальные материалы.
const base = new URL(process.env.PORTFOLIO_BASE_URL || 'http://127.0.0.1:3000');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname));
const ids = ['request', 'before', 'layout', 'concept', 'visuals', 'documents', 'result'];
let checks = 0;
function check(value, label) {assert.ok(value, label); checks++; console.log(`OK: ${label}`);}
const response = await fetch(new URL('/api/projects?limit=100', base), {signal: AbortSignal.timeout(30000)});
assert.equal(response.status, 200);
const json = await response.text();
const projects = JSON.parse(json);
check(projects.length > 0, 'MongoDB projects available');
check(!json.includes('blob.vercel-storage.com') && !json.includes('storageKey'), 'public API does not expose original storage URLs');
for (const project of projects) {
  check(ids.every((id) => typeof project.sections[id]?.enabled === 'boolean' && Array.isArray(project.sections[id].mediaIds)), `${project.slug}: seven configured sections`);
  check(!project.sections.documents.enabled && !project.sections.result.enabled, `${project.slug}: sections 6 and 7 are hidden`);
  check(ids.every((id) => project.sections[id].mediaIds.every((imageId) => project.media.some((image) => image.id === imageId))), `${project.slug}: valid image assignments`);
}
const first = projects[0];
for (const locale of ['ru', 'en', 'sr']) {
  const page = await fetch(new URL(`/${locale}/gallery/${first.slug}`, base), {signal: AbortSignal.timeout(45000)});
  const html = await page.text();
  assert.equal(page.status, 200);
  const visible = ids.filter((id) => first.sections[id].enabled);
  const rendered = [...html.matchAll(/data-project-section="([^"]+)"/g)].map((match) => match[1]);
  check(JSON.stringify(rendered) === JSON.stringify(visible), `${locale}: rendered sections match enabled flags`);
  const numbers = [...html.matchAll(/href="#(?:request|before|layout|concept|visuals|documents|result)"[^>]*><span>(\d+)<\/span>/g)].map((match) => Number(match[1]));
  check(JSON.stringify(numbers) === JSON.stringify(visible.map((_, index) => index + 1)), `${locale}: navigation numbers have no gaps`);
  check(!html.includes('id="documents"') && !html.includes('id="result"') && !html.includes('href="#documents"') && !html.includes('href="#result"'), `${locale}: disabled sections and anchors are absent`);
  check(!html.includes('blob.vercel-storage.com') && !html.includes('target="_blank"'), `${locale}: no links to original images`);
  const galleries = visible.filter((id) => first.sections[id].mediaIds.length > 0).length;
  check((html.match(/data-layout="masonry"/g) ?? []).length === galleries && (html.match(/<dialog\b/g) ?? []).length === galleries, `${locale}: same masonry gallery and viewer for every image section`);
  check(html.includes('data-protected-image="true"') && html.includes('draggable="false"'), `${locale}: images have interaction restrictions`);
  const admin = await fetch(new URL(`/${locale}/admin/projects`, base), {signal: AbortSignal.timeout(20000)});
  const adminHtml = await admin.text();
  check(admin.status === 200 && ids.every((id) => adminHtml.includes(`name="sections.${id}.enabled"`)), `${locale}: constructor fields in admin form`);
}
const image = first.media.find((item) => item.id === first.coverMediaId) ?? first.media[0];
const preview = await fetch(new URL(image.url, base), {signal: AbortSignal.timeout(45000)});
const bytes = Buffer.from(await preview.arrayBuffer());
const metadata = preview.ok ? await sharp(bytes).metadata() : {};
check(preview.status === 200 && preview.headers.get('content-type') === 'image/webp' && Math.max(metadata.width, metadata.height) <= 2560 && !metadata.exif, 'web preview is bounded and has no EXIF');
const optimized = new URL('/_next/image', base); optimized.searchParams.set('url', image.url); optimized.searchParams.set('w', '640'); optimized.searchParams.set('q', '90');
const optimizedResponse = await fetch(optimized, {signal: AbortSignal.timeout(45000)});
check(optimizedResponse.status === 200 && optimizedResponse.headers.get('content-type')?.startsWith('image/'), 'Next optimizer can load the protected preview');
check(optimizedResponse.headers.get('cross-origin-resource-policy') === 'same-origin', 'optimized preview also restricts cross-origin embedding');
check((await fetch(new URL(`${image.url}?url=https://example.com/x`, base))).status === 400, 'image endpoint cannot proxy arbitrary URLs');
check((await fetch(new URL(image.url, base), {headers: {'sec-fetch-site': 'cross-site'}})).status === 403, 'direct cross-site embedding rejected');
const editorUrl = new URL(`/api/projects/${first.id}/sections`, base);
check((await fetch(editorUrl)).status === 401, 'editor read requires admin access');
check((await fetch(editorUrl, {method: 'PATCH', headers: {'Content-Type': 'application/json'}, body: '{}'})).status === 401, 'editor write requires admin access');
if (process.env.PROJECT_ADMIN_TOKEN) {
  const headers = {Authorization: `Bearer ${process.env.PROJECT_ADMIN_TOKEN}`, 'Content-Type': 'application/json'};
  const settingsResponse = await fetch(editorUrl, {headers});
  const settings = await settingsResponse.json();
  check(settingsResponse.status === 200 && settings.id === first.id && !JSON.stringify(settings).includes('blob.vercel-storage.com'), 'authenticated editor loads settings without original URLs');
  const invalidSections = structuredClone(settings.sections);
  invalidSections.before.mediaIds = ['foreign-image-id'];
  const invalid = await fetch(editorUrl, {method: 'PATCH', headers, body: JSON.stringify({sections: invalidSections, updatedAt: settings.updatedAt})});
  check(invalid.status === 400, 'editor rejects image ID outside this project');
  const stale = await fetch(editorUrl, {method: 'PATCH', headers, body: JSON.stringify({sections: settings.sections, updatedAt: '2000-01-01T00:00:00.000Z'})});
  check(stale.status === 409, 'editor refuses to overwrite a newer version');
  const after = await (await fetch(editorUrl, {headers})).json();
  check(after.updatedAt === settings.updatedAt && JSON.stringify(after.sections) === JSON.stringify(settings.sections), 'negative API checks left the project unchanged');
}
console.log(`Passed ${checks} section/image HTTP checks. No records created or updated.`);
