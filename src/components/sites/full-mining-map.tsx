'use client';

import 'leaflet/dist/leaflet.css';
import { useState } from 'react';
import Link from 'next/link';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { LIBERIA_COUNTIES, SITE_STATUSES } from '@/lib/constants';
import { StatusBadge } from '@/components/shared/status-badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export interface FullMapSite {
  id: string;
  site_reference: string;
  name: string;
  county: string;
  district: string;
  latitude: number | null;
  longitude: number | null;
  status: string;
  cooperative_name: string;
}

const MARKER_COLORS: Record<string, string> = {
  verified: '#10B981',
  pending_review: '#F59E0B',
  submitted: '#F59E0B',
  under_review: '#2563EB',
  rejected: '#EF4444',
  suspended: '#64748B',
  draft: '#94A3B8',
};

export function FullMiningMap({ sites }: { sites: FullMapSite[] }) {
  const [search, setSearch] = useState('');
  const [county, setCounty] = useState('');
  const [status, setStatus] = useState('');
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');

  const filtered = sites.filter((s) => {
    if (county && s.county !== county) return false;
    if (status && s.status !== status) return false;
    if (
      search &&
      !s.name.toLowerCase().includes(search.toLowerCase()) &&
      !s.site_reference.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-4">
        <Input
          placeholder="Search site name or ref..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          value={county}
          onChange={(e) => setCounty(e.target.value)}
          className="h-9 rounded-md border border-slate-200 bg-white px-3 text-sm"
        >
          <option value="">All Counties</option>
          {LIBERIA_COUNTIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="h-9 rounded-md border border-slate-200 bg-white px-3 text-sm"
        >
          <option value="">All Statuses</option>
          {SITE_STATUSES.map((s) => (
            <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
          ))}
        </select>
        <div className="flex gap-2">
          <Button
            type="button"
            variant={viewMode === 'map' ? 'default' : 'outline'}
            className="flex-1"
            onClick={() => setViewMode('map')}
          >
            Map View
          </Button>
          <Button
            type="button"
            variant={viewMode === 'list' ? 'default' : 'outline'}
            className="flex-1"
            onClick={() => setViewMode('list')}
          >
            List View
          </Button>
        </div>
      </div>

      {viewMode === 'map' ? (
        <div className="h-[540px] w-full overflow-hidden rounded-lg border border-slate-200 bg-white">
          <MapContainer center={[6.4281, -9.4295]} zoom={7} className="z-0 h-full w-full">
            <TileLayer
              attribution="&copy; OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {filtered.map((site) => {
              if (site.latitude == null || site.longitude == null) return null;
              const color = MARKER_COLORS[site.status] ?? '#64748B';
              return (
                <CircleMarker
                  key={site.id}
                  center={[site.latitude, site.longitude]}
                  radius={9}
                  pathOptions={{ color, fillColor: color, fillOpacity: 0.85 }}
                >
                  <Popup>
                    <div className="space-y-1.5 text-xs">
                      <p className="font-bold text-slate-900">{site.name}</p>
                      <p className="font-mono text-slate-600">{site.site_reference}</p>
                      <p className="text-slate-700">{site.county} &bull; {site.district}</p>
                      <p className="text-slate-600">Coop: {site.cooperative_name}</p>
                      <p className="font-mono text-[11px] text-slate-500">
                        GPS: {site.latitude}, {site.longitude}
                      </p>
                      <Link
                        href={`/sites/${site.id}`}
                        className="inline-block font-semibold text-blue-700 hover:underline"
                      >
                        View Site Details &rarr;
                      </Link>
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })}
          </MapContainer>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((site) => (
            <div key={site.id} className="rounded-lg border border-slate-200 bg-white p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-slate-900">{site.name}</p>
                  <p className="font-mono text-xs text-slate-500">{site.site_reference}</p>
                </div>
                <StatusBadge status={site.status} />
              </div>
              <p className="text-xs text-slate-600">{site.county} &bull; {site.district}</p>
              <p className="text-xs text-slate-500">{site.cooperative_name}</p>
              <Link
                href={`/sites/${site.id}`}
                className="inline-block text-xs font-medium text-blue-700 hover:underline"
              >
                View Details &rarr;
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}