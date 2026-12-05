'use client';

import dynamic from 'next/dynamic';
import type { FullMapSite } from './full-mining-map';

const FullMiningMap = dynamic(
  () => import('./full-mining-map').then((m) => m.FullMiningMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[540px] items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-500">
        Loading interactive Liberia mining map...
      </div>
    ),
  }
);

export function FullMiningMapWrapper({ sites }: { sites: FullMapSite[] }) {
  return <FullMiningMap sites={sites} />;
}