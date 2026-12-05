import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, History } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUserProfile } from '@/lib/auth';
import { ProductionCorrectionForm } from '@/components/production/production-correction-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default async function ProductionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await getCurrentUserProfile();
  const supabase = await createClient();

  const { data: record } = await supabase
    .from('production_records')
    .select('*, mining_sites(name, site_reference, county), organizations(name)')
    .eq('id', id)
    .single();

  if (!record) notFound();

  const { data: revisions } = await supabase
    .from('production_record_revisions')
    .select('id, previous_quantity, new_quantity, previous_unit, new_unit, reason, changed_at, profiles(full_name)')
    .eq('production_record_id', id)
    .order('changed_at', { ascending: false });

  const canCorrect =
    profile &&
    ['super_admin', 'government_official', 'cooperative_manager'].includes(profile.role);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <Link
          href="/production"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Production Records
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Production Record Details
        </h1>
        <p className="text-xs text-slate-500">
          {record.mining_sites?.name} ({record.mining_sites?.site_reference}) &bull;{' '}
          {record.production_date}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-slate-200 bg-white shadow-xs">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Current Reported Output</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs text-slate-500">Quantity</p>
              <p className="text-lg font-bold text-slate-900">
                {Number(record.reported_quantity).toLocaleString()} {record.unit}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Production Date</p>
              <p className="font-medium text-slate-900">{record.production_date}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Cooperative</p>
              <p className="font-medium text-slate-900">{record.organizations?.name ?? '—'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">County</p>
              <p className="font-medium text-slate-900">{record.mining_sites?.county ?? '—'}</p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs text-slate-500">Notes</p>
              <p className="mt-0.5 text-xs text-slate-700">
                {record.notes || 'No notes provided.'}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white shadow-xs">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Controlled Correction</CardTitle>
            <CardDescription className="text-xs">
              Historical values are never silently overwritten. Every correction is preserved below.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {canCorrect ? (
              <ProductionCorrectionForm
                recordId={record.id}
                currentQuantity={Number(record.reported_quantity)}
                currentUnit={record.unit}
              />
            ) : (
              <p className="text-xs text-slate-500">
                You do not have permission to submit corrections for this record.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Revision History */}
      <Card className="border-slate-200 bg-white shadow-xs">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <History className="h-4 w-4 text-slate-600" />
            Correction &amp; Revision History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!revisions || revisions.length === 0 ? (
            <p className="text-xs text-slate-500">
              No corrections have been made to this production record.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {revisions.map((rev: any) => (
                <li key={rev.id} className="py-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-slate-900">
                      {rev.profiles?.full_name ?? 'Authorized User'} changed{' '}
                      <strong>
                        {rev.previous_quantity} {rev.previous_unit}
                      </strong>{' '}
                      &rarr;{' '}
                      <strong>
                        {rev.new_quantity} {rev.new_unit}
                      </strong>
                    </span>
                    <span className="text-slate-500">
                      {new Date(rev.changed_at).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1 text-slate-600">Reason: &ldquo;{rev.reason}&rdquo;</p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}