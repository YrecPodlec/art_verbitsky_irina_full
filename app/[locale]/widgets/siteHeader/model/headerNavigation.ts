type HeaderLink = {
  id: 'home' | 'interior' | 'gallery' | 'articles' | 'showroom' | 'directions' | 'about' | 'contact';
  href: string;
};

const interiorLinks: readonly HeaderLink[] = [
  {id: 'gallery', href: '/gallery'},
  {id: 'articles', href: '/articles'},
  {id: 'showroom', href: '/showroom'},
];

// Здесь меняется только середина шапки. Логотип и действия всегда одинаковые.
const navigation: Record<string, readonly HeaderLink[]> = {
  home: [
    {id: 'directions', href: '/#directions'},
    {id: 'about', href: '/#about'},
    {id: 'contact', href: '/#contact'},
  ],
  interior: interiorLinks,
  gallery: [
    {id: 'interior', href: '/interior'},
    {id: 'gallery', href: '/gallery'},
    {id: 'showroom', href: '/showroom'},
  ],
  articles: [
    {id: 'interior', href: '/interior'},
    {id: 'gallery', href: '/gallery'},
    {id: 'articles', href: '/articles'},
  ],
  showroom: [
    {id: 'interior', href: '/interior'},
    {id: 'gallery', href: '/gallery'},
    {id: 'showroom', href: '/showroom'},
  ],
  art: [
    {id: 'home', href: '/'},
    {id: 'interior', href: '/interior'},
    {id: 'articles', href: '/articles'},
  ],
};

// usePathname из i18n уже убирает /ru и /en. Кейсы /gallery/slug наследуют меню галереи.
export function getHeaderNavigation(pathname: string) {
  const section = pathname.split('/')[1] || 'home';
  return {
    section,
    links: Object.hasOwn(navigation, section) ? navigation[section] : navigation.art,
    scrollAdjustment: section === 'interior' ? '-5rem' : '1rem',
  };
}
