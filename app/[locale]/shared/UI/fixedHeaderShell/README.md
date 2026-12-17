# FixedHeaderShell

Серверная оболочка с props `header` и `children`, резервирующая место для fixed-шапки.
Высота берётся из `--fixed-header-height`; до гидратации — responsive fallback.
Подключена один раз в `app/[locale]/layout.tsx` вместе с общей шапкой сайта.

Шапка вызывает `shared/lib/layout/useFixedHeaderOffset.ts` со своим ref.
ResizeObserver обновляет высоту и `--site-header-offset` для якорей, cleanup
снимает inline-переменные при размонтировании. Высоту самого header не фиксируем.

Второй аргумент хука — поправка якорей: по умолчанию `1rem`, у Interior — `-5rem`.
Она записывается в `--anchor-scroll-adjustment` отдельно от высоты шапки.
Выбор поправки по маршруту — `widgets/siteHeader/model/headerNavigation.ts`.
