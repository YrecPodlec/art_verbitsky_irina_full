'use client';

import {useRef, useState, type FormEvent} from 'react';
import type {ProjectSections} from '@/app/[locale]/entities/project/sections';
import {readSectionFields} from '@/app/[locale]/entities/project/model/readSectionFields';

type RecordData = {id: string; slug: string; updatedAt: string; sections: ProjectSections; media: {id: string; contentKey: string}[]};

// Состояние и запросы отделены от разметки. Ключ живёт только в памяти вкладки;
// запрос сохранения отправляется вручную, без повторов при сетевой ошибке.
export function useProjectSectionsEditor() {
  const tokenRef = useRef('');
  const [project, setProject] = useState<RecordData | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  async function load(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    const id = String(form.get('projectId')).trim();
    const token = String(form.get('adminToken')).trim();
    setPending(true); setError(''); setSaved(false); setProject(null);
    try {
      const response = await fetch(`/api/projects/${encodeURIComponent(id)}/sections`, {headers: {Authorization: `Bearer ${token}`}, signal: AbortSignal.timeout(30000)});
      const body = await response.json();
      if (!response.ok) {setError(body.error ?? 'UNKNOWN'); return;}
      tokenRef.current = token;
      setProject(body);
    } catch {setError('NETWORK_ERROR');}
    finally {setPending(false);}
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!project || pending) return;
    const sections = readSectionFields(new FormData(event.currentTarget), project.sections);
    setPending(true); setError(''); setSaved(false);
    try {
      const response = await fetch(`/api/projects/${project.id}/sections`, {
        method: 'PATCH', headers: {'Content-Type': 'application/json', Authorization: `Bearer ${tokenRef.current}`},
        body: JSON.stringify({sections, updatedAt: project.updatedAt}), signal: AbortSignal.timeout(30000),
      });
      const body = await response.json();
      if (!response.ok) {setError(body.error ?? 'UNKNOWN'); return;}
      setProject({...project, sections: body.sections, updatedAt: body.updatedAt}); setSaved(true);
    } catch {setError('NETWORK_ERROR');}
    finally {setPending(false);}
  }
  return {project, pending, error, saved, load, save};
}
