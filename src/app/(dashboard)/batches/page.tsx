import Link from 'next/link';
import { Plus, Search, Package } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUserProfile } from '@/lib/auth';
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

const BATCH_STATUSES = [
  'created',
  'pending_verification',
  'verified',
  'under_review',
  'transferred',
  'sold',
  'rejected',
  'closed',
];

export default async function GoldBatchesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const params = await searchParams;
  const profile = await getCurrentUserProfile();
  const supabase = await createClient();

  let query = supabase
    .from('gold_batches')
    .select(
      'id, batch_code, reported_quantity, remaining_quantity, unit, status, created_at, mining_sites(name, county), custodian:organizations!gold_batches_current_custodian_org_id_fkey(name)'
    )
    .order('created_at', { ascending: false });

  if (params.status) query = query.eq('status', params.status);
  if (params.q) query = query.ilike('batch_code', `%${params.q}%`);

  const { data: batches } = await query;
  const canCreate =
    profile && ['super_admin', 'cooperative_manager'].includes(profile.role);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Gold Batch Management
          </h1>
          <p className="text-sm text-slate-500">
            Track unique gold batches, QR labels, verification status, and current custodian.
          </p>
        </div>
        {canCreate && (
          <Link href="/batches/new">
            <Button className="bg-blue-700 text-white hover:bg-blue-800">
              <Plus className="mr-2 h-4 w-4" />
              Create Gold Batch
            </Button>
          </Link>
        )}
      </div>

      {/* Search & Status Filter */}
      <Card className="border-slate-200 bg-white shadow-xs">
        <CardContent className="p-4">
          <form className="grid gap-3 sm:grid-cols-3">
            <div className="relative sm:col-span-2">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                name="q"
                defaultValue={params.q ?? ''}
                placeholder="Search by Batch ID (e.g. GTB-2026-000001)..."
                className="pl-9"
              />
            </div>
            <div className="flex gap-2">
              <select
                name="status"
                defaultValue={params.status ?? ''}
                className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
              >
                <option value="">All Statuses</option>
                {BATCH_STATUSES.map((s) => (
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

      {/* Batches Table */}
      <Card className="border-slate-200 bg-white shadow-xs">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Batch ID</TableHead>
                <TableHead>Source Site</TableHead>
                <TableHead>Reported / Remaining</TableHead>
                <TableHead>Current Custodian</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!batches || batches.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-10 text-center text-sm text-slate-500">
                    No gold batches found.
                  </TableCell>
                </TableRow>
              ) : (
                batches.map((b: any) => (
                  <TableRow key={b.id}>
                    <TableCell className="font-mono text-xs font-bold text-slate-900">
                      <span className="inline-flex items-center gap-1.5">
                        <Package className="h-3.5 w-3.5 text-[#D4AF37]" />
                        {b.batch_code}
                      </span>
                    </TableCell>
                    <TableCell className="text-xs text-slate-700">
                      {b.mining_sites?.name ?? '—'}
                    </TableCell>
                    <TableCell className="text-xs font-medium text-slate-900">
                      {b.reported_quantity} / {b.remaining_quantity} {b.unit}
                    </TableCell>
                    <TableCell className="text-xs text-slate-600">
                      {b.custodian?.name ?? '—'}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={b.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Link
                        href={`/batches/${b.id}`}
                        className="text-xs font-medium text-blue-700 hover:underline"
                      >
                        View &amp; QR &rarr;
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