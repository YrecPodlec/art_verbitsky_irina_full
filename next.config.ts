import {NextConfig} from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const nextConfig: NextConfig = {
  compress: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {key: 'X-Content-Type-Options', value: 'nosniff'},
          {key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin'},
          {key: 'X-Frame-Options', value: 'SAMEORIGIN'},
        ],
      },
      {
        source: '/_next/image',
        headers: [
          {key: 'Cross-Origin-Resource-Policy', value: 'same-origin'},
          {key: 'X-Robots-Tag', value: 'noindex, noimageindex'},
        ],
      },
    ];
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    qualities: [75, 80, 90],
    minimumCacheTTL: 86400,
    // Оригинальные Blob URL больше не принимаем в публичном оптимизаторе.
    // Проекты используют локальный /api/project-images с web-превью.
    remotePatterns: [],
  },
};

const withNextIntl = createNextIntlPlugin();
export default withNextIntl(nextConfig);
