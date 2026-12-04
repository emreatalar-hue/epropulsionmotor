import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'ePropulsion Motor',
    short_name: 'ePropulsion',
    lang: 'tr',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#005dac',
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
