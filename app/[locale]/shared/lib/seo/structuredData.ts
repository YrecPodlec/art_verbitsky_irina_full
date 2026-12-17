import {site} from '@/app/[locale]/shared/config/site';
import {localizedPath} from './metadata';

type BreadcrumbItem = {href: string; label: string};

const absoluteUrl = (path: string) => `${site.url}${path.startsWith('/') ? path : `/${path}`}`;

export function buildWebsiteJsonLd(locale: string, description: string) {
  const homeUrl = absoluteUrl(localizedPath(locale));
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${site.url}/#website`,
        url: homeUrl,
        name: site.displayName,
        description,
        inLanguage: locale,
      },
      {
        '@type': 'Person',
        '@id': `${site.url}/#person`,
        name: site.displayName,
        url: homeUrl,
        email: `mailto:${site.email}`,
        jobTitle: 'Interior Designer',
        image: absoluteUrl(site.ogImage),
        knowsLanguage: ['ru', 'en', 'sr'],
      },
    ],
  };
}

export function buildBreadcrumbJsonLd(locale: string, items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      item: absoluteUrl(localizedPath(locale, item.href === '/' ? '' : item.href)),
    })),
  };
}

export function buildInteriorServiceJsonLd(locale: string, title: string, description: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: title,
    description,
    url: absoluteUrl(localizedPath(locale, '/interior')),
    email: `mailto:${site.email}`,
    image: absoluteUrl(site.ogImage),
    founder: {'@id': `${site.url}/#person`, '@type': 'Person', name: site.displayName},
    availableLanguage: ['Russian', 'English', 'Serbian'],
    serviceType: ['Residential Interior Design', 'Commercial Interior Design', 'Biophilic Design', 'Salutogenic Design'],
  };
}

export function buildCollectionJsonLd(locale: string, title: string, description: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: title,
    description,
    url: absoluteUrl(localizedPath(locale, '/gallery')),
    inLanguage: locale,
    isPartOf: {'@id': `${site.url}/#website`},
  };
}

export function buildProjectJsonLd(
  locale: string,
  project: {name: string; summary: string; description: string; country: string; city: string; year: number | null; slug: string},
) {
  const location = [project.city, project.country].filter((part) => part && part !== '—').join(', ');
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.name,
    description: project.description || project.summary,
    url: absoluteUrl(localizedPath(locale, `/gallery/${project.slug}`)),
    inLanguage: locale,
    creator: {'@type': 'Person', name: site.displayName, url: absoluteUrl(localizedPath(locale))},
    image: absoluteUrl(site.ogImage),
    ...(project.year ? {dateCreated: String(project.year)} : {}),
    ...(location ? {contentLocation: {'@type': 'Place', name: location}} : {}),
  };
}
