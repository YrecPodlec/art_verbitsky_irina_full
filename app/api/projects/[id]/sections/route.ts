import {readProjectSections, editProjectSections} from '@/app/[locale]/entities/project/api/editProjectSections';
import {ProjectInputError} from '@/app/[locale]/entities/project/model/projectInputError';
import {checkAdminAccess} from '@/app/[locale]/shared/lib/api/adminAccess';
import {readJson} from '@/app/[locale]/shared/lib/api/readJson';
import {revalidatePath, revalidateTag} from 'next/cache';

export const runtime = 'nodejs';
type Context = {params: Promise<{id: string}>};
const json = (body: unknown, status = 200) => Response.json(body, {status, headers: {'Cache-Control': 'no-store'}});

// Все операции редактора требуют тот же секрет, что и создание проекта.
export async function GET(request: Request, {params}: Context) {
  const access = checkAdminAccess(request);
  if (access) return json({error: access.error}, access.status);
  const {id} = await params;
  if (!/^[a-f\d]{24}$/i.test(id)) return json({error: 'INVALID_PROJECT_INPUT', field: 'id'}, 400);
  try {
    const project = await readProjectSections(id);
    return project ? json(project) : json({error: 'PROJECT_NOT_FOUND'}, 404);
  } catch {
    console.error('PROJECT_SECTIONS_READ_FAILED');
    return json({error: 'DATABASE_UNAVAILABLE'}, 503);
  }
}

export async function PATCH(request: Request, {params}: Context) {
  const access = checkAdminAccess(request);
  if (access) return json({error: access.error}, access.status);
  const {id} = await params;
  if (!/^[a-f\d]{24}$/i.test(id)) return json({error: 'INVALID_PROJECT_INPUT', field: 'id'}, 400);
  try {
    const result = await editProjectSections(id, await readJson(request));
    if ('error' in result) return json({error: result.error}, result.status);
    revalidateTag('project-images', {expire: 0});
    revalidateTag('projects', {expire: 0});
    revalidatePath('/[locale]/interior', 'page');
    revalidatePath('/[locale]/gallery/[slug]', 'page');
    return json(result.project);
  } catch (error: unknown) {
    if (error instanceof ProjectInputError) return json({error: 'INVALID_PROJECT_INPUT', field: error.field}, 400);
    if (error instanceof Error) {
      if ('code' in error && error.code === 'P2034') return json({error: 'PROJECT_CHANGED'}, 409);
      if (error.message === 'INVALID_JSON') return json({error: error.message}, 400);
      if (error.message === 'PAYLOAD_TOO_LARGE') return json({error: error.message}, 413);
      if (error.message === 'UNSUPPORTED_MEDIA_TYPE') return json({error: error.message}, 415);
    }
    console.error('PROJECT_SECTIONS_UPDATE_FAILED');
    return json({error: 'DATABASE_UNAVAILABLE'}, 503);
  }
}
