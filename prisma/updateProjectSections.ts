import 'dotenv/config';
import {mkdir, writeFile} from 'node:fs/promises';
import {isDeepStrictEqual} from 'node:util';
import {PrismaClient, type Prisma} from '../app/generated/prisma/client';
import {parseProjectSections} from '../app/[locale]/entities/project/model/projectSections';
import {projectValidator, classificationValidator} from './projectValidator';

const prisma = new PrismaClient({log: []});
const apply = process.argv.includes('--apply');

// Разовое обновление только sections. Повторный запуск сохраняет ручные назначения
// и выключает пункты 6/7 согласно задаче. Ни новые проекты, ни картинки не создаются.
async function main() {
  if (!process.env.DATABASE_URL || new URL(process.env.DATABASE_URL).pathname !== '/portfolio') throw new Error('EXPECTED_PORTFOLIO_DATABASE');
  const records = await prisma.project.findMany();
  const changes = records.map((record) => {
    const sections = parseProjectSections(record.sections ?? undefined, record.media);
    sections.documents.enabled = false;
    sections.result.enabled = false;
    return {record, sections};
  }).filter(({record, sections}) => !isDeepStrictEqual(record.sections, sections));
  const info = await prisma.$runCommandRaw({listCollections: 1, filter: {name: 'projects'}});
  const collection = (info.cursor as {firstBatch: {options?: {validator?: Prisma.InputJsonObject}}[]}).firstBatch[0];
  if (!collection) throw new Error('PROJECTS_COLLECTION_MISSING');
  const previous = collection.options?.validator;
  // Не затираем посторонние правила. Наш старый валидатор заменяем расширенной версией.
  const validator = !previous || !Object.keys(previous).length || isDeepStrictEqual(previous, classificationValidator) || isDeepStrictEqual(previous, projectValidator)
    ? projectValidator : {$and: [previous, projectValidator]};
  console.log(JSON.stringify({mode: apply ? 'apply' : 'check', projects: records.length, update: changes.length, hide: ['documents', 'result'], images: records.reduce((sum, record) => sum + record.media.length, 0)}));
  if (!apply) return;
  await mkdir('.next/project-sections-backups', {recursive: true});
  const backup = `.next/project-sections-backups/${Date.now()}.json`;
  await writeFile(backup, JSON.stringify({validator: previous, projects: records.map(({id, sections, updatedAt}) => ({id, sections, updatedAt}))}, null, 2));
  if (changes.length) await prisma.$transaction(async (tx) => {
    for (const {record, sections} of changes) {
      const changed = await tx.project.updateMany({where: {id: record.id, updatedAt: record.updatedAt}, data: {sections: {set: sections}}});
      if (changed.count !== 1) throw new Error('PROJECT_CHANGED_DURING_UPDATE');
    }
  }, {maxWait: 10000, timeout: 60000});
  await prisma.$runCommandRaw({collMod: 'projects', validator: validator as Prisma.InputJsonObject, validationLevel: 'strict', validationAction: 'error'});
  const after = await prisma.project.findMany();
  if (after.length !== records.length) throw new Error('PROJECT_COUNT_CHANGED');
  for (const before of records) {
    const updated = after.find((record) => record.id === before.id);
    if (!updated) throw new Error('PROJECT_MISSING_AFTER_UPDATE');
    const {sections: oldSections, updatedAt: oldDate, ...original} = before;
    const {sections, updatedAt, ...preserved} = updated;
    void oldSections; void oldDate; void updatedAt;
    if (!isDeepStrictEqual(original, preserved)) throw new Error('UNRELATED_PROJECT_DATA_CHANGED');
    const parsed = parseProjectSections(sections, updated.media);
    if (parsed.documents.enabled || parsed.result.enabled) throw new Error('HIDDEN_SECTIONS_NOT_DISABLED');
  }
  console.log(JSON.stringify({verified: true, projects: after.length, originalsUnchanged: true, documentsHidden: true, resultsHidden: true, backup}));
}

main().catch((error: unknown) => {
  const code = error instanceof Error && 'code' in error && /^P\d{4}$/.test(String(error.code)) ? String(error.code) :
    error instanceof Error && /^[A-Z_]+$/.test(error.message) ? error.message : 'PROJECT_SECTIONS_UPDATE_FAILED';
  console.error(JSON.stringify({error: code})); process.exitCode = 1;
}).finally(() => prisma.$disconnect());
