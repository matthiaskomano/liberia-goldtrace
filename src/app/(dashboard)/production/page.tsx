import Link from 'next/link';
import { Plus, Pickaxe } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUserProfile } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export default async function ProductionRecordsPage({
  searchParams,
}: {
  searchParams: Promise<{ site?: string }>;
}) {
  const params = await searchParams;
  const profile = await getCurrentUserProfile();
  const supabase = await createClient();

  const { data: sites } = await supabase
    .from('mining_sites')
    .select('id, name, site_reference')
    .order('name');

  let query = supabase
    .from('production_records')
    .select(
      'id, production_date, reported_quantity, unit, notes, created_at, mining_sites(name, site_reference, county), organizations(name)'
    )
    .order('production_date', { ascending: false });

  if (params.site) {
    query = query.eq('site_id', params.site);
  }

  const { data: records } = await query;

  const totalGrams = (records ?? []).reduce((sum, r) => {
    const qty = Number(r.reported_quantity);
    return sum + (r.unit === 'kilograms' ? qty * 1000 : qty);
  }, 0);

  const canCreate =
    profile &&
    ['super_admin', 'cooperative_manager', 'miner_operator'].includes(profile.role);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Production Records
          </h1>
          <p className="text-sm text-slate-500">
            Reported gold output across registered mining sites. Total shown:{' '}
            <strong className="text-slate-900">{totalGrams.toLocaleString()} g</strong>
          </p>
        </div>
        {canCreate && (
          <Link href="/production/new">
            <Button className="bg-blue-700 text-white hover:bg-blue-800">
              <Plus className="mr-2 h-4 w-4" />
              Record Production
            </Button>
          </Link>
        )}
      </div>

      {/* Site Filter */}
      <Card className="border-slate-200 bg-white shadow-xs">
        <CardContent className="p-4">
          <form className="flex flex-wrap items-center gap-3">
            <select
              name="site"
              defaultValue={params.site ?? ''}
              className="h-9 min-w-[240px] rounded-md border border-slate-200 bg-white px-3 text-sm"
            >
              <option value="">All Mining Sites</option>
              {(sites ?? []).map((s) => (
                <option key={s.id} value={s.id}>
                  {s.site_reference} — {s.name}
                </option>
              ))}
            </select>
            <Button type="submit" variant="outline">
              Filter
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Records Table */}
      <Card className="border-slate-200 bg-white shadow-xs">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Mining Site</TableHead>
                <TableHead>Cooperative</TableHead>
                <TableHead>Reported Output</TableHead>
                <TableHead>Notes</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!records || records.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-10 text-center text-sm text-slate-500">
                    No production records found.
                  </TableCell>
                </TableRow>
              ) : (
                records.map((rec: any) => (
                  <TableRow key={rec.id}>
                    <TableCell className="text-xs font-medium text-slate-900">
                      {rec.production_date}
                    </TableCell>
                    <TableCell className="text-xs">
                      <span className="inline-flex items-center gap-1.5 font-medium text-slate-900">
                        <Pickaxe className="h-3.5 w-3.5 text-[#D4AF37]" />
                        {rec.mining_sites?.name ?? '—'}
                      </span>
                      <p className="font-mono text-[11px] text-slate-500">
                        {rec.mining_sites?.site_reference}
                      </p>
                    </TableCell>
                    <TableCell className="text-xs text-slate-600">
                      {rec.organizations?.name ?? '—'}
                    </TableCell>
                    <TableCell className="text-xs font-semibold text-slate-900">
                      {Number(rec.reported_quantity).toLocaleString()} {rec.unit}
                    </TableCell>
                    <TableCell className="max-w-xs truncate text-xs text-slate-500">
                      {rec.notes || '—'}
                    </TableCell>
                    <TableCell className="text-right">
                      <Link
                        href={`/production/${rec.id}`}
                        className="text-xs font-medium text-blue-700 hover:underline"
                      >
                        Details &amp; History &rarr;
                      </Link>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}