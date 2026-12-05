import { createClient } from '@/lib/supabase/server';
import { FullMiningMapWrapper } from '@/components/sites/full-mining-map-wrapper';

export default async function MiningMapPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from('mining_sites')
    .select('id, site_reference, name, county, district, latitude, longitude, status, organizations(name)')
    .order('created_at', { ascending: false });

  const sites = (data ?? []).map((s: any) => ({
    id: s.id,
    site_reference: s.site_reference,
    name: s.name,
    county: s.county,
    district: s.district,
    latitude: s.latitude,
    longitude: s.longitude,
    status: s.status,
    cooperative_name: s.organizations?.name ?? '—',
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Interactive Mining Sites Map
        </h1>
        <p className="text-sm text-slate-500">
          Green: Verified &bull; Yellow: Pending &bull; Blue: Under Review &bull; Red: Rejected &bull; Grey: Suspended
        </p>
      </div>
      <FullMiningMapWrapper sites={sites} />
    </div>
  );
}