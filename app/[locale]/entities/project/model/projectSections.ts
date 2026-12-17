import {ProjectInputError} from './projectInputError';

// Порядок блоков один для меню, страницы и формы. Номера вычисляются после фильтрации.
export const PROJECT_SECTION_IDS = ['request', 'before', 'layout', 'concept', 'visuals', 'documents', 'result'] as const;
export type ProjectSectionId = typeof PROJECT_SECTION_IDS[number];
export type ProjectSectionSettings = {enabled: boolean; mediaIds: string[]};
export type ProjectSections = Record<ProjectSectionId, ProjectSectionSettings>;
type Media = {id: string; category: string};

// Совместимость со старыми проектами и начальные настройки новой формы.
// Документация и реализация сохраняют материалы, но пока выключены по умолчанию.
export function createDefaultProjectSections(media: readonly Media[]): ProjectSections {
  const ids = (category: string) => media.filter((image) => image.category === category).map((image) => image.id);
  return {
    request: {enabled: true, mediaIds: []},
    before: {enabled: true, mediaIds: []},
    layout: {enabled: true, mediaIds: []},
    concept: {enabled: true, mediaIds: ids('concept')},
    visuals: {enabled: true, mediaIds: ids('visualization')},
    documents: {enabled: false, mediaIds: ids('drawing')},
    result: {enabled: false, mediaIds: ids('photo')},
  };
}

// ID должен принадлежать этому же проекту. Один кадр можно назначить разным блокам,
// но повторять его внутри одного блока нельзя. Исходный объект не изменяем.
export function parseProjectSections(value: unknown, media: readonly Media[]): ProjectSections {
  if (value === undefined) return createDefaultProjectSections(media);
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new ProjectInputError('sections');
  const input = value as Record<string, unknown>;
  if (Object.keys(input).length !== PROJECT_SECTION_IDS.length || Object.keys(input).some((id) => !PROJECT_SECTION_IDS.includes(id as ProjectSectionId))) {
    throw new ProjectInputError('sections');
  }
  const knownIds = new Set(media.map((image) => image.id));
  return Object.fromEntries(PROJECT_SECTION_IDS.map((id) => {
    const section = input[id];
    const field = `sections.${id}`;
    if (!section || typeof section !== 'object' || Array.isArray(section)) throw new ProjectInputError(field);
    const settings = section as Record<string, unknown>;
    if (Object.keys(settings).some((key) => key !== 'enabled' && key !== 'mediaIds')) throw new ProjectInputError(field);
    if (typeof settings.enabled !== 'boolean') throw new ProjectInputError(`${field}.enabled`);
    if (!Array.isArray(settings.mediaIds) || settings.mediaIds.length > media.length ||
      settings.mediaIds.some((imageId) => typeof imageId !== 'string' || !knownIds.has(imageId)) ||
      new Set(settings.mediaIds).size !== settings.mediaIds.length) throw new ProjectInputError(`${field}.mediaIds`);
    return [id, {enabled: settings.enabled, mediaIds: [...settings.mediaIds]}];
  })) as ProjectSections;
}

// Одна подготовка данных для навигации, секций и кнопки просмотра на первом экране.
export function getVisibleProjectSections<T extends {id: string}>(project: {sections: ProjectSections; media: readonly T[]}) {
  const images = new Map(project.media.map((image) => [image.id, image]));
  return PROJECT_SECTION_IDS.filter((id) => project.sections[id].enabled).map((id) => ({
    id,
    media: project.sections[id].mediaIds.map((imageId) => images.get(imageId)).filter((image): image is T => image !== undefined),
  }));
}
