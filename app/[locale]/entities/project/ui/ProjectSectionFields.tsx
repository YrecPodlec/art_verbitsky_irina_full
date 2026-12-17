import {PROJECT_SECTION_IDS, type ProjectSections} from '../model/projectSections';
import styles from './ProjectSectionFields.module.scss';

type Props = {
  images: {id: string; label: string}[];
  sections?: ProjectSections;
  titles: Record<typeof PROJECT_SECTION_IDS[number], {title: string}>;
  copy: {sectionEnabled: string; sectionImages: string; noSectionImages: string};
};

// Одинаковые поля конструктора для создания и редактирования проекта.
// Здесь только разметка: чтение FormData и запросы находятся в features.
export function ProjectSectionFields({images, sections, titles, copy}: Props) {
  return <div className={styles.list}>{PROJECT_SECTION_IDS.map((id) => <fieldset key={id} className={styles.section}>
    <legend>{titles[id].title}</legend>
    <label className={styles.choice}><input type="checkbox" name={`sections.${id}.enabled`} defaultChecked={sections?.[id].enabled ?? (id !== 'documents' && id !== 'result')} />{copy.sectionEnabled}</label>
    <p>{images.length ? copy.sectionImages : copy.noSectionImages}</p>
    <div className={styles.images}>{images.map((image) => <label className={styles.choice} key={image.id}>
      <input type="checkbox" name={`sections.${id}.mediaIds`} value={image.id} defaultChecked={sections?.[id].mediaIds.includes(image.id) ?? false} />{image.label}
    </label>)}</div>
  </fieldset>)}</div>;
}
