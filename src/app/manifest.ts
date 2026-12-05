import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Liberia GoldTrace — Digital Gold Traceability',
    short_name: 'GoldTrace',
    description:
      'Offline-first digital gold traceability and responsible mining platform for Liberia.',
    start_url: '/dashboard',
    display: 'standalone',
    background_color: '#0B1F3A',
    theme_color: '#0B1F3A',
    orientation: 'portrait-primary',
    icons: [
      {
        src: '/favicon.ico',
        sizes: '64x64 32x32 24x24 16x16',
        type: 'image/x-icon',
      },
    ],
  };
}