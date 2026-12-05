'use client';

import dynamic from 'next/dynamic';
import type { MapSiteItem } from './mining-sites-mini-map';

const MiningSitesMiniMap = dynamic(
  () => import('./mining-sites-mini-map').then((mod) => mod.MiningSitesMiniMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-64 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-500">
        Loading Liberia mining sites map...
      </div>
    ),
  }
);

export function MiningMapWrapper({ sites }: { sites: MapSiteItem[] }) {
  return <MiningSitesMiniMap sites={sites} />;
}