# Общая конфигурация

[site.ts](site.ts) содержит имя, единственный email и телефон сайта.
Пока телефон — только `+381`: `ContactDetails` показывает его с пометкой
«Номер уточняется» без неработающей ссылки на звонок.

[navigation.ts](navigation.ts) задаёт список ID страниц, их `href` и логического родителя `parent`
для хлебных крошек.

`PageId` — допустимые идентификаторы. `parent: null` означает корень.
`gallery`, `articles` и `showroom` имеют родителя `interior`,
при этом их URL остаются плоскими: `/gallery`, `/articles`, `/showroom`.

Чтобы добавить страницу, обнови `PageId`, `navigationPages` и перевод
`breadcrumbs.<id>` в обеих локалях. Сам маршрут создаётся отдельно.
Не создавай циклы в родителях.

Полный пример использования: [lib/navigation](../lib/navigation/README.md).
Ссылки навбара по разделам хранятся отдельно в `widgets/siteHeader/model/headerNavigation.ts`;
конфигурация хлебных крошек их не изменяет.
[Назад к shared](../README.md).
