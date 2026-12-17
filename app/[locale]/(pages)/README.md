# Страницы и маршруты

Эта папка группирует маршруты. Скобки в `(pages)` не добавляются в URL.
Префикс языка задаёт родительская `[locale]`.

| Папка | Адрес | Состояние |
| --- | --- | --- |
| [interior](interior/README.md) | `/ru/interior`, `/en/interior` | Полная страница дизайна интерьера |
| [gallery](gallery/README.md) | `/ru/gallery`, `/en/gallery` | Серверный каталог с фильтрами и пагинацией |
| [gallery/[slug]/page.tsx](gallery/[slug]/page.tsx) | `/ru/gallery/miami-house` | Подробный кейс с материалами из БД |
| [articles/page.tsx](articles/page.tsx) | `/ru/articles` | Заглушка |
| [showroom/page.tsx](showroom/page.tsx) | `/ru/showroom` | Заглушка |
| [admin/projects/page.tsx](admin/projects/page.tsx) | `/ru/admin/projects` | Форма добавления проекта; POST защищён серверным ключом |

У оставшихся заглушек одна схема: подготовка хлебных крошек и `SectionPlaceholder`.
Разметка заглушки описана в [каталоге UI](../shared/UI/README.md).

## Добавить страницу

1. Создать папку маршрута с `page.tsx`.
2. Собрать страницу из widgets и общих элементов; тексты добавить в обе локали.
3. Если нужны хлебные крошки, добавить ID и родителя в `shared/config/navigation.ts`.
4. Получить `getLocalizedBreadcrumbs(id)` на сервере и передать результат в `Breadcrumbs`.
5. Если нужен пункт навбара, добавить его в `widgets/siteHeader/model/headerNavigation.ts`.
6. Проверить адреса обеих локалей и ссылки.

Хлебные крошки не создают маршрут автоматически. Подробности —
в [документации навигации](../shared/lib/navigation/README.md).
Шапка находится в родительском layout. Общий футер подключается на interior
и в layout галереи (включая вложенные кейсы).
