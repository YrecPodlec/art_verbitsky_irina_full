import {PROJECT_SECTION_IDS, type ProjectSections} from './projectSections';

// Чтение выбранных блоков без хранения второй копии checkbox-состояния в React.
export function readSectionFields(form: FormData, previous?: ProjectSections): ProjectSections {
  return Object.fromEntries(PROJECT_SECTION_IDS.map((id) => {
    const selected = form.getAll(`sections.${id}.mediaIds`).map(String);
    const oldOrder = previous?.[id].mediaIds ?? [];
    return [id, {
      enabled: form.has(`sections.${id}.enabled`),
      mediaIds: [...oldOrder.filter((imageId) => selected.includes(imageId)), ...selected.filter((imageId) => !oldOrder.includes(imageId))],
    }];
  })) as ProjectSections;
}
