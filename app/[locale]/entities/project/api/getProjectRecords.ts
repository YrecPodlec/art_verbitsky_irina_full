import 'server-only';
import {unstable_cache} from 'next/cache';
import {connection} from 'next/server';
import {findOrderedProjects} from './findOrderedProjects';

export type ProjectQuery = {
  featured?: boolean;
  limit?: number;
};

const readCachedProjectRecords = unstable_cache(
  async (featuredKey: 'all' | 'true' | 'false', limit: number | null) =>
    findOrderedProjects(
      {
        publicationStatus: 'published',
        ...(featuredKey === 'all' ? {} : {featured: featuredKey === 'true'}),
      },
      0,
      limit ?? undefined,
    ),
  ['public-project-records-v1'],
  {revalidate: 300, tags: ['projects']},
);

// Запрос не знает ничего о JSX и переводах. Черновики никогда не отдаём посетителю.
export async function getProjectRecords({featured, limit}: ProjectQuery = {}) {
  if (limit !== undefined && (!Number.isSafeInteger(limit) || limit < 1 || limit > 100)) {
    throw new RangeError('INVALID_PROJECT_LIMIT');
  }

  // Читаем актуальную БД при запросе страницы через короткий серверный кеш (сбрасывается админкой).
  await connection();
  const featuredKey = featured === undefined ? 'all' : featured ? 'true' : 'false';
  return readCachedProjectRecords(featuredKey, limit ?? null);
}
