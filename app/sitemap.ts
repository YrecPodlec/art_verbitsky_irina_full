import type {MetadataRoute} from 'next';
import {routing} from '@/i18n/routing';
import {site} from '@/app/[locale]/shared/config/site';
import {prisma} from '@/app/[locale]/shared/lib/db/prisma';

export const revalidate = 3600;

function localeAlternates(suffix: string) {
  const languages: Record<string, string> = {};
  for (const locale of routing.locales) {
    languages[locale] = `${site.url}/${locale}${suffix}`;
  }
  languages['x-default'] = `${site.url}/${routing.defaultLocale}${suffix}`;
  return {languages};
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticPaths: {suffix: string; changeFrequency: 'weekly' | 'monthly'; priority: number}[] = [
    {suffix: '', changeFrequency: 'monthly', priority: 1.0},
    {suffix: '/interior', changeFrequency: 'weekly', priority: 0.95},
    {suffix: '/gallery', changeFrequency: 'weekly', priority: 0.9},
  ];

  const entries: MetadataRoute.Sitemap = [];
  for (const {suffix, changeFrequency, priority} of staticPaths) {
    const alternates = localeAlternates(suffix);
    for (const locale of routing.locales) {
      entries.push({
        url: `${site.url}/${locale}${suffix}`,
        lastModified: now,
        changeFrequency,
        priority,
        alternates,
      });
    }
  }

  try {
    const projects = await prisma.project.findMany({
      where: {publicationStatus: 'published'},
      select: {slug: true, updatedAt: true},
      orderBy: [{updatedAt: 'desc'}],
    });
    for (const project of projects) {
      const suffix = `/gallery/${project.slug}`;
      const alternates = localeAlternates(suffix);
      for (const locale of routing.locales) {
        entries.push({
          url: `${site.url}/${locale}${suffix}`,
          lastModified: project.updatedAt,
          changeFrequency: 'monthly',
          priority: 0.8,
          alternates,
        });
      }
    }
  } catch {
    // Если БД временно недоступна (например, в офлайн-сборке), отдаём статические маршруты без падения.
  }

  return entries;
}
