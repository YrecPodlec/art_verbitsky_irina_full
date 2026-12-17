'use client';

import type messages from '@/messages/en.json';
import {ProjectSectionFields} from '@/app/[locale]/entities/project/sections';
import {FormField} from '@/app/[locale]/shared/UI/formField/FormField';
import {ActionButton} from '@/app/[locale]/shared/UI/actionLink';
import styles from './ProjectSectionsEditor.module.scss';
import {useProjectSectionsEditor} from '../model/useProjectSectionsEditor';

type Props = {copy: typeof messages.projectAdmin; sectionTitles: typeof messages.projectCase.sections};

// Отдельная форма меняет только блоки существующего проекта. Ключ хранится в памяти
// вкладки, не в URL/localStorage; никакие изменения не отправляются автоматически.
export function ProjectSectionsEditor({copy, sectionTitles}: Props) {
  const {project, pending, error, saved, load, save} = useProjectSectionsEditor();
  return <section className={styles.editor}>
    <h2>{copy.editSectionsTitle}</h2><p>{copy.editSectionsHint}</p>
    <form onSubmit={load} className={styles.form}><fieldset disabled={pending} className={styles.fields}>
      <FormField label={copy.fields.adminToken}><input name="adminToken" type="password" required minLength={32} autoComplete="off" /></FormField>
      <FormField label={copy.projectId}><input name="projectId" required pattern="[a-fA-F0-9]{24}" maxLength={24} /></FormField>
      <ActionButton type="submit" variant="outline">{copy.loadProject}</ActionButton>
    </fieldset></form>
    {project && <form onSubmit={save} className={styles.form} key={project.id}>
      <h3>{project.slug}</h3><fieldset className={styles.fields} disabled={pending}>
        <ProjectSectionFields sections={project.sections} images={project.media.map((image, index) => ({id: image.id, label: `${copy.image} ${index + 1} · ${image.contentKey}`}))} titles={sectionTitles} copy={copy} />
        <ActionButton type="submit">{pending ? copy.saving : copy.saveSections}</ActionButton>
      </fieldset>
    </form>}
    {saved && <p role="status">{copy.sectionsSaved}</p>}
    {error && <p role="alert">{copy.errors[error as keyof typeof copy.errors] ?? copy.errors.UNKNOWN}</p>}
  </section>;
}
