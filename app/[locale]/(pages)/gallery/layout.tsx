import type {ReactNode} from 'react';
import {setRequestLocale} from 'next-intl/server';
import {SiteFooter} from '@/app/[locale]/widgets/siteFooter';
import styles from './portfolio.module.scss';

// Тема и общий футер каталога и кейсов. Шапка уже подключена в locale-layout.
export default async function PortfolioLayout({children, params}: {children: ReactNode; params: Promise<{locale: string}>}) {
  const {locale} = await params;
  setRequestLocale(locale);
  return <div className={styles.root}>{children}<SiteFooter /></div>;
}
