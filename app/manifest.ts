import type {MetadataRoute} from 'next';
import {site} from '@/app/[locale]/shared/config/site';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${site.displayName} — Interior Design & Art`,
    short_name: site.displayName,
    description: 'Residential and commercial interior design by Irina Verbitsky.',
    start_url: '/ru',
    display: 'browser',
    background_color: '#061e18',
    theme_color: '#082b22',
  };
}
