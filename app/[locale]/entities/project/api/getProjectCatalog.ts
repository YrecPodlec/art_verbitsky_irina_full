import 'server-only';
import {cache} from 'react';
import {unstable_cache} from 'next/cache';
import {connection} from 'next/server';
import {getLocale, getMessages, getTranslations} from 'next-intl/server';
import type {Prisma} from '@/app/generated/prisma/client';
import {prisma} from '@/app/[locale]/shared/lib/db/prisma';
import {localizeProjects} from '../model/getProjects';
import {CATALOG_PAGE_SIZE, matchingContentKeys, type CatalogFilters} from '../model/catalogQuery';
import {findOrderedProjects} from './findOrderedProjects';

const readCachedCountries = unstable_cache(
  async () =>
    prisma.project.findMany({
      where: {publicationStatus: 'published', countryCode: {not: null}},
      distinct: ['countryCode'],
      select: {countryCode: true, contentKey: true},
    }),
  ['public-project-countries-v1'],
  {revalidate: 300, tags: ['projects']},
);

const readCachedCatalogPage = unstable_cache(
  async (
    type: CatalogFilters['type'],
    category: CatalogFilters['category'],
    country: string,
    q: string,
    matchedKeys: string[],
    requestedPage: number,
  ) => {
    const where: Prisma.ProjectWhereInput = {
      publicationStatus: 'published',
      ...(type && {type}),
      ...(category && {category}),
      ...(country && {countryCode: country}),
      ...(q && {
        OR: [
          {contentKey: {in: matchedKeys}},
          {slug: q.toLowerCase()},
          {citySlug: q.toLowerCase()},
        ],
      }),
    };
    const total = await prisma.project.count({where});
    const pages = Math.max(1, Math.ceil(total / CATALOG_PAGE_SIZE));
    const page = Math.min(requestedPage, pages);
    const records = await findOrderedProjects(where, (page - 1) * CATALOG_PAGE_SIZE, CATALOG_PAGE_SIZE);
    return {records, total, pages, page};
  },
  ['public-project-catalog-page-v1'],
  {revalidate: 300, tags: ['projects']},
);

const readCachedProjectBySlug = unstable_cache(
  async (slug: string) => prisma.project.findFirst({where: {slug, publicationStatus: 'published'}}),
  ['public-project-by-slug-v1'],
  {revalidate: 300, tags: ['projects']},
);

// В MongoDB выполняются фильтры, подсчёт и пагинация; результаты кешируются и сбрасываются из админки.
export async function getProjectCatalog(filters: CatalogFilters) {
  await connection();
  const [locale, messages, t] = await Promise.all([getLocale(), getMessages(), getTranslations('projects')]);
  const matchedKeys = filters.q ? matchingContentKeys(messages.projects as Record<string, unknown>, filters.q) : [];
  const [{records, total, pages, page}, countries] = await Promise.all([
    readCachedCatalogPage(filters.type, filters.category, filters.country, filters.q, matchedKeys, filters.page),
    readCachedCountries(),
  ]);
  return {
    projects: await localizeProjects(records),
    total,
    pages,
    page,
    countries: countries
      .map((country) => ({value: country.countryCode!, label: t(`${country.contentKey}.country`)}))
      .sort((a, b) => a.label.localeCompare(b.label, locale)),
  };
}

// React cache устраняет повторное чтение одного кейса для metadata и JSX в рамках запроса.
// Без connection() кейсы кешируются на глобальном Edge CDN (ISR) и отдаются за ~20–40 мс в Сербии и США.
export const getProjectBySlug = cache(async (slug: string) => {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 100) return null;
  const record = await readCachedProjectBySlug(slug);
  return record ? (await localizeProjects([record]))[0] : null;
});
