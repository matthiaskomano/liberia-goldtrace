'use client';

import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import Link from 'next/link';

export interface MapSiteItem {
  id: string;
  site_reference: string;
  name: string;
  county: string;
  latitude: number | null;
  longitude: number | null;
  status: string;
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

export function MiningSitesMiniMap({ sites }: { sites: MapSiteItem[] }) {
  return (
    <div className="h-64 w-full overflow-hidden rounded-lg border border-slate-200">
      <MapContainer
        center={[6.4281, -9.4295]} // Liberia center
        zoom={6}
        scrollWheelZoom={false}
        className="h-full w-full z-0"
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {sites.map((site) => {
          if (site.latitude == null || site.longitude == null) return null;
          const color = MARKER_COLORS[site.status] ?? '#64748B';
          return (
            <CircleMarker
              key={site.id}
              center={[site.latitude, site.longitude]}
              radius={8}
              pathOptions={{ color, fillColor: color, fillOpacity: 0.8 }}
            >
              <Popup>
                <div className="space-y-1 text-xs">
                  <p className="font-semibold text-slate-900">{site.name}</p>
                  <p className="text-slate-600">
                    {site.site_reference} &bull; {site.county}
                  </p>
                  <p className="capitalize text-slate-700">
                    Status: {site.status.replace(/_/g, ' ')}
                  </p>
                  <Link
                    href={`/sites`}
                    className="inline-block font-medium text-blue-700 hover:underline"
                  >
                    View in Sites &rarr;
                  </Link>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}