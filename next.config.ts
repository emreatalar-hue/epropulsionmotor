import type { NextConfig } from 'next';

// STATIC_EXPORT=1 npm run build → out/ klasörüne statik site (PHP'li hostlar için).
// Normal build (Node.js / Vercel) → fiyatlar sunucuda 30 dakikada bir yenilenir (ISR).
const isStatic = process.env.STATIC_EXPORT === '1';

const nextConfig: NextConfig = {
  ...(isStatic ? { output: 'export', images: { unoptimized: true }, trailingSlash: true } : {}),
  poweredByHeader: false,
  // 1024 MB'lık sunucuda derleme belleğini düşük tutmak için sayfalar tek işçiyle üretilir
  experimental: { cpus: 1 },
  ...(isStatic
    ? {}
    : {
        // Eski statik sitedeki .html adreslerini yeni adreslere yönlendir
        async redirects() {
          return [
            // www → çıplak alan adı
            { source: '/:path*', has: [{ type: 'host', value: 'www.epropulsionmotor.com' }], destination: 'https://epropulsionmotor.com/:path*', permanent: true },
            { source: '/index.html', destination: '/', permanent: true },
            { source: '/urun/:slug.html', destination: '/urun/:slug', permanent: true },
            { source: '/iletisim.html', destination: '/iletisim', permanent: true },
            { source: '/gizlilik.html', destination: '/gizlilik', permanent: true },
            { source: '/cerez-politikasi.html', destination: '/cerez-politikasi', permanent: true },
            { source: '/teklif.html', destination: '/teklif', permanent: true },
            { source: '/rehber.html', destination: '/rehber', permanent: true },
            { source: '/rehber/:slug.html', destination: '/rehber/:slug', permanent: true },
          ];
        },
        async headers() {
          const csp = [
            "default-src 'self'",
            "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com",
            "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com",
            "img-src 'self' data: https://i.ytimg.com https://*.google-analytics.com https://www.googletagmanager.com",
            'frame-src https://www.youtube-nocookie.com',
            "style-src 'self' 'unsafe-inline'",
            "font-src 'self'",
            "object-src 'none'",
            "base-uri 'self'",
            "form-action 'self'",
            "frame-ancestors 'none'",
          ].join('; ');
          return [
            {
              source: '/:path*',
              headers: [
                { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
                { key: 'X-Content-Type-Options', value: 'nosniff' },
                { key: 'X-Frame-Options', value: 'DENY' },
                { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
                { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
                // Önce yalnızca raporlar; birkaç gün sorun görülmezse "Content-Security-Policy" olarak zorunlu hâle getirin
                { key: 'Content-Security-Policy-Report-Only', value: csp },
              ],
            },
            { source: '/img/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' }] },
          ];
        },
      }),
};

export default nextConfig;
