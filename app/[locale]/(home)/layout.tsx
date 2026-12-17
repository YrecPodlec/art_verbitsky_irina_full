import type {ReactNode} from 'react';
import {setRequestLocale} from 'next-intl/server';
import {SiteFooter} from '@/app/[locale]/widgets/siteFooter';
import styles from './home.module.scss';

// Скобки в (home) не добавляют сегмент в URL: главная остаётся /ru, /en или /sr.
// Шапка общая в locale-layout; setRequestLocale позволяет собирать группу статически (SSG).
export default async function HomeLayout({children, params}: {children: ReactNode; params: Promise<{locale: string}>}) {
  const {locale} = await params;
  setRequestLocale(locale);
  return <div className={styles.root}>{children}<SiteFooter /></div>;
}
