import {categoriesByType} from '../app/[locale]/entities/project/model/projectClassification';
import {PROJECT_SECTION_IDS} from '../app/[locale]/entities/project/model/projectSections';

// MongoDB проверит эти сочетания даже при записи напрямую через Compass.
// Список берём из того же справочника, что и проверка приложения.
export const classificationValidator = {
  $jsonSchema: {
    bsonType: 'object',
    required: ['type', 'category'],
    oneOf: Object.entries(categoriesByType).map(([type, categories]) => ({
      properties: {
        type: {enum: [type]},
        category: {enum: [...categories]},
      },
    })),
  },
};

// Проверяем структуру и ссылки также при ручном изменении через Compass.
// Исходный валидатор классификации остаётся отдельным экспортом для обновления старой БД.
export const projectValidator = {
  $jsonSchema: {
    ...classificationValidator.$jsonSchema,
    required: ['type', 'category', 'sections'],
    properties: {sections: {
      bsonType: 'object', required: [...PROJECT_SECTION_IDS], additionalProperties: false,
      properties: Object.fromEntries(PROJECT_SECTION_IDS.map((id) => [id, {
        bsonType: 'object', required: ['enabled', 'mediaIds'], additionalProperties: false,
        properties: {
          enabled: {bsonType: 'bool'},
          mediaIds: {bsonType: 'array', uniqueItems: true, items: {bsonType: 'string'}},
        },
      }])),
    }},
  },
  $expr: {$and: PROJECT_SECTION_IDS.map((id) => ({$setIsSubset: [
    {$ifNull: [`$sections.${id}.mediaIds`, []]},
    {$map: {input: {$ifNull: ['$media', []]}, as: 'image', in: '$$image.id'}},
  ]}))},
};
