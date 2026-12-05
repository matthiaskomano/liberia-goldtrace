import Link from 'next/link';
import { Plus, MapPin, Search } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUserProfile } from '@/lib/auth';
import { LIBERIA_COUNTIES, SITE_STATUSES } from '@/lib/constants';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export default async function MiningSitesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; county?: string; status?: string }>;
}) {
  const params = await searchParams;
  const profile = await getCurrentUserProfile();
  const supabase = await createClient();

  let query = supabase
    .from('mining_sites')
    .select('id, site_reference, name, county, district, status, registration_date, organizations(name)')
    .order('created_at', { ascending: false });

  if (params.county) query = query.eq('county', params.county);
  if (params.status) query = query.eq('status', params.status);
  if (params.q) {
    query = query.or(`name.ilike.%${params.q}%,site_reference.ilike.%${params.q}%`);
  }

  const { data: sites } = await query;
  const canCreate =
    profile && ['super_admin', 'cooperative_manager'].includes(profile.role);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Mining Site Management
          </h1>
          <p className="text-sm text-slate-500">
            Register, review, and monitor artisanal and small-scale gold mining sites.
          </p>
        </div>
        {canCreate && (
          <Link href="/sites/new">
            <Button className="bg-blue-700 text-white hover:bg-blue-800">
              <Plus className="mr-2 h-4 w-4" />
              Register Mining Site
            </Button>
          </Link>
        )}
      </div>

      {/* Filters */}
      <Card className="border-slate-200 bg-white shadow-xs">
        <CardContent className="p-4">
          <form className="grid gap-3 sm:grid-cols-4">
            <div className="relative sm:col-span-2">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                name="q"
                defaultValue={params.q ?? ''}
                placeholder="Search by site name or reference..."
                className="pl-9"
              />
            </div>

            <select
              name="county"
              defaultValue={params.county ?? ''}
              className="flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
            >
              <option value="">All Counties</option>
              {LIBERIA_COUNTIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <div className="flex gap-2">
              <select
                name="status"
                defaultValue={params.status ?? ''}
                className="flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
              >
                <option value="">All Statuses</option>
                {SITE_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s.replace(/_/g, ' ')}
                  </option>
                ))}
              </select>
              <Button type="submit" variant="outline">
                Filter
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Sites Table */}
      <Card className="border-slate-200 bg-white shadow-xs">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reference</TableHead>
                <TableHead>Site Name</TableHead>
                <TableHead>County / District</TableHead>
                <TableHead>Cooperative</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!sites || sites.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-10 text-center text-sm text-slate-500">
                    No mining sites match your current filters.
                  </TableCell>
                </TableRow>
              ) : (
                sites.map((site: any) => (
                  <TableRow key={site.id}>
                    <TableCell className="font-mono text-xs font-semibold text-slate-900">
                      {site.site_reference}
                    </TableCell>
                    <TableCell className="font-medium text-slate-900">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        {site.name}
                      </span>
                    </TableCell>
                    <TableCell className="text-xs text-slate-600">
                      {site.county} &bull; {site.district}
                    </TableCell>
                    <TableCell className="text-xs text-slate-600">
                      {site.organizations?.name ?? '—'}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={site.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Link
                        href={`/sites/${site.id}`}
                        className="text-xs font-medium text-blue-700 hover:underline"
                      >
                        View Details &rarr;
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