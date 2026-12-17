import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {SectionPlaceholder} from '@/app/[locale]/shared/UI/sectionPlaceholder/SectionPlaceholder';
import {Breadcrumbs} from '@/app/[locale]/shared/UI/breadcrumbs';
import {getLocalizedBreadcrumbs} from '@/app/[locale]/shared/lib/navigation/getLocalizedBreadcrumbs';
import {buildPageMetadata} from '@/app/[locale]/shared/lib/seo/metadata';

type Props = {params: Promise<{locale: string}>};

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'siteHeader'});
  return buildPageMetadata({
    locale,
    pathname: '/articles',
    title: `${t('articles')} — ${t('brandName')}`,
    description: t('comingSoon'),
    noIndex: true,
  });
}

// Журнал из макета пока обозначен маршрутом-заглушкой для навигации.
export default async function ArticlesPage({params}: Props) {
  const {locale} = await params;
  setRequestLocale(locale);
  const breadcrumbs = await getLocalizedBreadcrumbs('articles');
  return <SectionPlaceholder section="articles" breadcrumbs={<Breadcrumbs {...breadcrumbs} />} />;
}
