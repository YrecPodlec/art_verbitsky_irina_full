import assert from 'node:assert/strict';
import test from 'node:test';
import {categoriesByType, isProjectClassification} from '../app/[locale]/entities/project/model/projectClassification';
import {projectValidator} from './projectValidator';

test('MongoDB требует оба поля классификации и объект документа', () => {
  assert.equal(projectValidator.$jsonSchema.bsonType, 'object');
  assert.deepEqual(projectValidator.$jsonSchema.required, ['type', 'category', 'sections']);
});

test('БД требует семь блоков, boolean, уникальные ID и проверку принадлежности изображений', () => {
  const schema = projectValidator.$jsonSchema.properties.sections;
  assert.equal(schema.required.length, 7);
  for (const section of Object.values(schema.properties)) {
    assert.equal(section.properties.enabled.bsonType, 'bool');
    assert.equal(section.properties.mediaIds.uniqueItems, true);
  }
  assert.equal(projectValidator.$expr.$and.length, 7);
});

for (const type of Object.keys(categoriesByType)) {
  for (const category of Object.values(categoriesByType).flat()) {
    test(`MongoDB oneOf и проверка приложения согласованы: ${type}/${category}`, () => {
      const matches = projectValidator.$jsonSchema.oneOf.filter(({properties}) =>
        properties.type.enum.includes(type) && (properties.category.enum as string[]).includes(category),
      );
      assert.equal(matches.length === 1, isProjectClassification({type, category}));
    });
  }
}
