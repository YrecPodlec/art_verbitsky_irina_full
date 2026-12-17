import type {Metadata} from 'next';
import {routing} from '@/i18n/routing';
import {site} from '@/app/[locale]/shared/config/site';

const ogLocaleByLocale: Record<string, string> = {
  ru: 'ru_RU',
  en: 'en_US',
  sr: 'sr_RS',
};

function normalizePathname(pathname: string) {
  if (!pathname || pathname === '/') return '';
  return pathname.startsWith('/') ? pathname : `/${pathname}`;
}

export function localizedPath(locale: string, pathname = '') {
  return `/${locale}${normalizePathname(pathname)}`;
}

export function buildLanguageAlternates(locale: string, pathname = ''): Metadata['alternates'] {
  const suffix = normalizePathname(pathname);
  const languages: Record<string, string> = {};
  for (const loc of routing.locales) {
    languages[loc] = `/${loc}${suffix}`;
  }
  languages['x-default'] = `/${routing.defaultLocale}${suffix}`;
  return {
    canonical: `/${locale}${suffix}`,
    languages,
  };
}

type BuildPageMetadataOptions = {
  locale: string;
  pathname?: string;
  title: string;
  description: string;
  image?: string;
  imageAlt?: string;
  type?: 'website' | 'article';
  noIndex?: boolean;
};

// Единый сборщик SEO-метаданных: canonical, hreflang (ru/en/sr), OpenGraph, Twitter Card и robots.
export function buildPageMetadata({
  locale,
  pathname = '',
  title,
  description,
  image = site.ogImage,
  imageAlt,
  type = 'website',
  noIndex = false,
}: BuildPageMetadataOptions): Metadata {
  const ogLocale = ogLocaleByLocale[locale] ?? 'ru_RU';
  const alternateLocale = Object.entries(ogLocaleByLocale)
    .filter(([key]) => key !== locale)
    .map(([, value]) => value);
  const url = localizedPath(locale, pathname);
  const ogImages = [{url: image, width: 1200, height: 630, alt: imageAlt || title}];

  return {
    title,
    description,
    alternates: noIndex ? undefined : buildLanguageAlternates(locale, pathname),
    openGraph: {
      type,
      locale: ogLocale,
      alternateLocale,
      siteName: site.displayName,
      title,
      description,
      url,
      images: ogImages,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
    robots: noIndex
      ? {index: false, follow: false}
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-image-preview': 'large',
            'max-snippet': -1,
            'max-video-preview': -1,
          },
        },
  };
}
