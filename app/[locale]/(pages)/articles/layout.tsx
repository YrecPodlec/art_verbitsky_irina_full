import type {ReactNode} from 'react';
import {setRequestLocale} from 'next-intl/server';
import {SiteFooter} from '@/app/[locale]/widgets/siteFooter';

// Шапка находится в locale-layout; здесь подключаем общий футер журнала.
export default async function ArticlesLayout({children, params}: {children: ReactNode; params: Promise<{locale: string}>}) {
  const {locale} = await params;
  setRequestLocale(locale);
  return <>{children}<SiteFooter /></>;
}
