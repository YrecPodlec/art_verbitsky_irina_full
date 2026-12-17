// Общие контакты и базовые адреса сайта, не дублируем в каждом виджете и API.
function resolveSiteUrl() {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim() || process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (!raw) return 'https://irinaverbitsky.com';
  const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  return normalized.replace(/\/+$/, '');
}

export const site = {
  name: 'IRINA VERBITSKY',
  displayName: 'Irina Verbitsky',
  email: 'verbitsky.vastu@gmail.com',
  // Пока известен только код страны: не создаём неработающий tel:+381.
  phone: '+381',
  url: resolveSiteUrl(),
  ogImage: '/og-cover.jpg',
  blobHost: process.env.PROJECT_BLOB_HOST?.trim() || 'mstvzrmidf14lpdu.public.blob.vercel-storage.com',
} as const;
