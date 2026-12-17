'use client';

import {useEffect} from 'react';
import {useTranslations} from 'next-intl';
import {ActionButton, ActionLink} from '@/app/[locale]/shared/UI/actionLink';
import styles from './errorPages.module.scss';

export default function LocaleError({error, reset}: {error: Error & {digest?: string}; reset: () => void}) {
  const t = useTranslations('errorPages.runtime');

  useEffect(() => {
    console.error('ROUTE_ERROR_BOUNDARY', error.digest ?? 'unknown');
  }, [error]);

  return (
    <main id="main" className={styles.page}>
      <p className={styles.eyebrow}>{t('eyebrow')}</p>
      <h1 className={styles.title}>{t('title')}</h1>
      <p className={styles.description}>{t('description')}</p>
      <div className={styles.actions}>
        <ActionButton variant="gold" onClick={reset}>{t('retry')}</ActionButton>
        <ActionLink href="/" variant="outline">{t('home')}</ActionLink>
      </div>
    </main>
  );
}
