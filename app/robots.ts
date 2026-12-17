import type {MetadataRoute} from 'next';
import {site} from '@/app/[locale]/shared/config/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/*/admin/', '/*/art', '/*/articles', '/*/showroom'],
      },
    ],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
