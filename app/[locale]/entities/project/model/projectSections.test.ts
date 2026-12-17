import assert from 'node:assert/strict';
import test from 'node:test';
import {createDefaultProjectSections, getVisibleProjectSections, parseProjectSections} from './projectSections';
import {ProjectInputError} from './projectInputError';
import {readSectionFields} from './readSectionFields';

const images = [{id: 'a', category: 'visualization'}, {id: 'b', category: 'drawing'}, {id: 'c', category: 'photo'}];

test('Старые изображения сохраняются в своих блоках, пункты 6 и 7 выключены', () => {
  const sections = createDefaultProjectSections(images);
  assert.deepEqual(sections.visuals.mediaIds, ['a']);
  assert.deepEqual(sections.documents, {enabled: false, mediaIds: ['b']});
  assert.deepEqual(sections.result, {enabled: false, mediaIds: ['c']});
});

test('Скрытый средний блок отсутствует в общем списке: номера map идут без пропусков', () => {
  const sections = createDefaultProjectSections(images);
  sections.before.enabled = false;
  const visible = getVisibleProjectSections({sections, media: images});
  assert.deepEqual(visible.map(({id}, index) => [index + 1, id]), [[1, 'request'], [2, 'layout'], [3, 'concept'], [4, 'visuals']]);
});

test('Назначение изображений не зависит от категории и сохраняет порядок ID', () => {
  const sections = createDefaultProjectSections(images);
  sections.before.mediaIds = ['c', 'a'];
  sections.request.mediaIds = ['a'];
  const parsed = parseProjectSections(sections, images);
  const visible = getVisibleProjectSections({sections: parsed, media: images});
  assert.deepEqual(visible.find(({id}) => id === 'before')?.media.map(({id}) => id), ['c', 'a']);
  assert.deepEqual(visible[0].media.map(({id}) => id), ['a']);
});

test('Все блоки могут быть выключены без ссылки на несуществующую галерею', () => {
  const sections = createDefaultProjectSections(images);
  Object.values(sections).forEach((section) => {section.enabled = false;});
  assert.deepEqual(getVisibleProjectSections({sections, media: images}), []);
});

test('Отклоняем чужие ID, повторы, неполную структуру и строковые boolean', () => {
  for (const invalid of [null, [], {}, {...createDefaultProjectSections(images), extra: {enabled: true, mediaIds: []}}]) {
    assert.throws(() => parseProjectSections(invalid, images), ProjectInputError);
  }
  for (const settings of [{enabled: 'false', mediaIds: []}, {enabled: true, mediaIds: ['foreign']}, {enabled: true, mediaIds: ['a', 'a']}, {enabled: true, mediaIds: [], url: 'extra'}]) {
    assert.throws(() => parseProjectSections({...createDefaultProjectSections(images), before: settings}, images), ProjectInputError);
  }
});

test('Разбор не меняет исходный документ; выключение не удаляет назначения', () => {
  const sections = createDefaultProjectSections(images);
  sections.visuals.enabled = false;
  const snapshot = structuredClone(sections);
  const parsed = parseProjectSections(sections, images);
  parsed.visuals.mediaIds.push('c');
  assert.deepEqual(sections, snapshot);
  assert.deepEqual(sections.visuals.mediaIds, ['a']);
});

test('Форма читает явные false и массивы назначений, включая текстовые блоки', () => {
  const form = new FormData();
  form.set('sections.request.enabled', 'on');
  form.append('sections.request.mediaIds', 'c');
  form.append('sections.request.mediaIds', 'a');
  const sections = parseProjectSections(readSectionFields(form), images);
  assert.deepEqual(sections.request, {enabled: true, mediaIds: ['c', 'a']});
  assert.deepEqual(sections.documents, {enabled: false, mediaIds: []});
});

test('Редактирование переключателя не меняет ручной порядок выбранных кадров', () => {
  const previous = createDefaultProjectSections(images);
  previous.before.mediaIds = ['c', 'a'];
  const form = new FormData();
  form.append('sections.before.mediaIds', 'a');
  form.append('sections.before.mediaIds', 'b');
  form.append('sections.before.mediaIds', 'c');
  assert.deepEqual(readSectionFields(form, previous).before.mediaIds, ['c', 'a', 'b']);
});
