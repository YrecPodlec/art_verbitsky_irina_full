import 'server-only';
import {prisma} from '@/app/[locale]/shared/lib/db/prisma';
import {parseProjectSections} from '../model/projectSections';
import {ProjectInputError} from '../model/projectInputError';

// Редактору не нужны оригинальные URL. Отдаём только подписи выбора и настройки.
export async function readProjectSections(id: string) {
  const project = await prisma.project.findUnique({where: {id}, select: {
    id: true, slug: true, contentKey: true, updatedAt: true, sections: true,
    media: {select: {id: true, contentKey: true, category: true}},
  }});
  return project ? {...project, sections: parseProjectSections(project.sections ?? undefined, project.media)} : null;
}

// PATCH изменяет только sections, не перезаписывает обложку, изображения или переводы.
// Версия updatedAt защищает правки от сохранения поверх более свежего изменения.
export async function editProjectSections(id: string, input: unknown) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new ProjectInputError('sections');
  const data = input as Record<string, unknown>;
  if (Object.keys(data).some((key) => key !== 'sections' && key !== 'updatedAt') ||
    !data.sections || typeof data.updatedAt !== 'string' || !Number.isFinite(Date.parse(data.updatedAt))) throw new ProjectInputError('sections');
  return prisma.$transaction(async (tx) => {
    const project = await tx.project.findUnique({where: {id}, select: {media: true, updatedAt: true}});
    if (!project) return {error: 'PROJECT_NOT_FOUND', status: 404} as const;
    const sections = parseProjectSections(data.sections, project.media);
    const updated = await tx.project.updateMany({where: {id, updatedAt: new Date(data.updatedAt as string)}, data: {sections: {set: sections}}});
    if (updated.count !== 1) return {error: 'PROJECT_CHANGED', status: 409} as const;
    return {project: await tx.project.findUniqueOrThrow({where: {id}, select: {id: true, updatedAt: true, sections: true}})};
  });
}
