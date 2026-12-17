import {getTranslations} from 'next-intl/server';
import {site} from '@/app/[locale]/shared/config/site';
import styles from './UsageNotice.module.scss';

// Это уведомление об условиях использования, не лицензия Creative Commons
// и не техническая гарантия защиты. Значки сопровождаются обычными текстами.
export async function UsageNotice() {
  const t = await getTranslations('siteFooter.rights');
  return <section className={styles.notice} aria-labelledby="site-usage-title" data-usage-notice="true">
    <div className={styles.heading}><span aria-hidden="true">©</span><h2 id="site-usage-title">{t('title')}</h2></div>
    <p>{t('ownership')}</p>
    <ul className={styles.rules}>
      <li><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5M3 3l18 18" /></svg><span>{t('noDownload')}</span></li>
      <li><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="8" r="3" /><path d="M5 21v-2a7 7 0 0 1 14 0v2M3 3l18 18" /></svg><span>{t('noAttributionTheft')}</span></li>
      <li><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 6V3h8v3M3 8h18v13H3zM3 13h18M3 3l18 18" /></svg><span>{t('noCommercial')}</span></li>
    </ul>
    <p className={styles.terms}>{t('terms')}</p>
    <p className={styles.permission}>{t('permission')} <a href={`mailto:${site.email}`}>{site.email}</a></p>
  </section>;
}
