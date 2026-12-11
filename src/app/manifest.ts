import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'What 2 Cook — Smart Culinary & Modular Recipe System',
    short_name: 'What 2 Cook',
    description:
      'Precision stove-side recipe reader, ratio scaling engine, studio editor, and smart meal recommendations.',
    start_url: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#0E0F12',
    theme_color: '#0E0F12',
    categories: ['food', 'lifestyle', 'utilities'],
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/icons/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
