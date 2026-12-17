import {getTranslations} from 'next-intl/server';
import {ActionLink} from '@/app/[locale]/shared/UI/actionLink';
import {SiteFooter} from '@/app/[locale]/widgets/siteFooter';
import styles from './errorPages.module.scss';

export default async function LocaleNotFound() {
  const t = await getTranslations('errorPages.notFound');
  return (
    <>
      <main id="main" className={styles.page}>
        <p className={styles.eyebrow}>{t('eyebrow')}</p>
        <h1 className={styles.title}>{t('title')}</h1>
        <p className={styles.description}>{t('description')}</p>
        <div className={styles.actions}>
          <ActionLink href="/" variant="gold">{t('home')}</ActionLink>
          <ActionLink href="/gallery" variant="outline">{t('gallery')}</ActionLink>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
