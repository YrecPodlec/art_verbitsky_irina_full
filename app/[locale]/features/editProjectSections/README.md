# Редактор блоков существующего проекта

На `/ru/admin/projects` и `/en/admin/projects`, перед формой создания проекта.
Загружает настройки только после ввода MongoDB ID и ключа `PROJECT_ADMIN_TOKEN`.
Открытие страницы не читает БД и ничего не записывает.

`ui/ProjectSectionsEditor.tsx` — разметка и переводы из messages.
`model/useProjectSectionsEditor.ts` — состояние и явные GET/PATCH.
Общие поля — `entities/project/ui/ProjectSectionFields.tsx`.
Серверная логика — `entities/project/api/editProjectSections.ts`.

Выключенный блок сохраняет назначенные картинки. При сохранении сохраняется
прежний порядок выбранных ID, новые добавляются в конец. Для ручной перестановки
пока меняй порядок `sections.<id>.mediaIds` в Compass.
Редактор меняет только sections. Добавление файлов в Blob и редактирование переводов
здесь не выполняются. При 409 загрузи настройки заново: другая правка уже сохранена.
Ключ не попадает в URL, localStorage, данные проекта или публичный API.

[Объект БД, все поля и проверки](../../../../prisma/SECTIONS.md).
