import {Suspense} from 'react';
import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {InteriorHero} from '@/app/[locale]/widgets/interiorHero';
import {FeaturedProjects} from '@/app/[locale]/widgets/featuredProjects';
import {InteriorServices} from '@/app/[locale]/widgets/interiorServices';
import {WorkProcess} from '@/app/[locale]/widgets/workProcess';
import {DesignerAbout} from '@/app/[locale]/widgets/designerAbout';
import {ShowroomTeaser} from '@/app/[locale]/widgets/showroomTeaser';
import {InteriorContact} from '@/app/[locale]/widgets/interiorContact';
import {SiteFooter} from '@/app/[locale]/widgets/siteFooter';
import {InquiryProvider} from '@/app/[locale]/features/projectInquiry';
import {SectionNavigation} from '@/app/[locale]/features/sectionNavigation';
import {Breadcrumbs} from '@/app/[locale]/shared/UI/breadcrumbs';
import {JsonLd} from '@/app/[locale]/shared/UI/jsonLd/JsonLd';
import {getLocalizedBreadcrumbs} from '@/app/[locale]/shared/lib/navigation/getLocalizedBreadcrumbs';
import {buildPageMetadata} from '@/app/[locale]/shared/lib/seo/metadata';
import {buildBreadcrumbJsonLd, buildInteriorServiceJsonLd} from '@/app/[locale]/shared/lib/seo/structuredData';

type InteriorPageProps = {
  params: Promise<{locale: string}>;
};

// ISR: Vercel кеширует готовую страницу на глобальном Edge CDN (Сербия, Европа, США) на 5 минут
// и сбрасывает кеш сразу при создании/изменении проекта в админке.
export const revalidate = 300;

// Заголовок и описание страницы локализуются на сервере, как и её содержимое.
export async function generateMetadata({params}: InteriorPageProps): Promise<Metadata> {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'interiorHero'});
  return buildPageMetadata({
    locale,
    pathname: '/interior',
    title: t('metaTitle'),
    description: t('metaDescription'),
    imageAlt: t('imageAlt'),
  });
}

// Страница собирает виджеты; блоки с чтением MongoDB обёрнуты в Suspense для мгновенного TTFB первого экрана.
export default async function InteriorPage({params}: InteriorPageProps) {
  const {locale} = await params;
  setRequestLocale(locale);
  const [breadcrumbs, t, heroT] = await Promise.all([
    getLocalizedBreadcrumbs('interior'),
    getTranslations('sectionNavigation'),
    getTranslations('interiorHero'),
  ]);
  const sections = ['beginning', 'projects', 'services', 'process', 'approach', 'showroom', 'contacts'].map((id) => ({id, label: t(id)}));

  return (
    <InquiryProvider>
      <JsonLd data={buildInteriorServiceJsonLd(locale, heroT('metaTitle'), heroT('metaDescription'))} />
      <JsonLd data={buildBreadcrumbJsonLd(locale, breadcrumbs.items)} />
      <main id="main">
        <InteriorHero breadcrumbs={<Breadcrumbs {...breadcrumbs} />} />
        <Suspense fallback={<section id="projects" style={{minHeight: '36rem', background: 'var(--color-forest)'}} aria-busy="true" />}>
          <FeaturedProjects />
        </Suspense>
        <InteriorServices />
        <WorkProcess />
        <DesignerAbout />
        <Suspense fallback={<section id="showroom" style={{minHeight: '28rem', background: 'var(--color-forest-deep)'}} aria-busy="true" />}>
          <ShowroomTeaser />
        </Suspense>
        <InteriorContact />
      </main>
      <SectionNavigation sections={sections} label={t('label')} backToTop={t('backToTop')} />
      <SiteFooter />
    </InquiryProvider>
  );
}
