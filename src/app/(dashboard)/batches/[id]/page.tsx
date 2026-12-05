import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ShieldCheck, Clock } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUserProfile } from '@/lib/auth';
import { StatusBadge } from '@/components/shared/status-badge';
import { BatchQrCard } from '@/components/batches/batch-qr-card';
import { BatchStatusPanel } from '@/components/batches/batch-status-panel';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default async function GoldBatchDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await getCurrentUserProfile();
  const supabase = await createClient();

  const { data: batch } = await supabase
    .from('gold_batches')
    .select(
      `*,
      mining_sites(id, name, site_reference, county),
      cooperative:organizations!gold_batches_cooperative_id_fkey(name),
      custodian:organizations!gold_batches_current_custodian_org_id_fkey(name)`
    )
    .eq('id', id)
    .single();

  if (!batch) notFound();

  const { data: events } = await supabase
    .from('batch_events')
    .select('id, event_type, description, quantity, reference_number, created_at, profiles(full_name)')
    .eq('batch_id', id)
    .order('created_at', { ascending: true });

  const canVerify =
    profile && ['super_admin', 'government_official'].includes(profile.role);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <Link
            href="/batches"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Gold Batches
          </Link>
          <h1 className="font-mono text-2xl font-bold tracking-tight text-slate-900">
            {batch.batch_code}
          </h1>
          <p className="text-xs text-slate-500">
            Source: {batch.mining_sites?.name} ({batch.mining_sites?.county})
          </p>
        </div>
        <StatusBadge status={batch.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Batch Details + Verification */}
        <div className="space-y-6 lg:col-span-2">
          <Card className="border-slate-200 bg-white shadow-xs">
            <CardHeader>
              <CardTitle className="text-base font-semibold">Batch Specifications</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-500">Reported Quantity</p>
                <p className="font-semibold text-slate-900">
                  {batch.reported_quantity} {batch.unit}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Remaining Quantity</p>
                <p className="font-semibold text-slate-900">
                  {batch.remaining_quantity} {batch.unit}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Origin Cooperative</p>
                <p className="font-medium text-slate-900">{batch.cooperative?.name ?? '—'}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Current Documented Custodian</p>
                <p className="font-medium text-slate-900">{batch.custodian?.name ?? '—'}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Created At</p>
                <p className="text-xs font-medium text-slate-900">
                  {new Date(batch.created_at).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Official Verification</p>
                <p className="text-xs font-medium text-slate-900">
                  {batch.verified_at
                    ? `Verified on ${new Date(batch.verified_at).toLocaleString()}`
                    : 'Not yet institutionally verified'}
                </p>
              </div>
            </CardContent>
          </Card>

          {canVerify && (
            <Card className="border-slate-200 bg-white shadow-xs">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base font-semibold">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  Official Batch Verification
                </CardTitle>
                <CardDescription className="text-xs">
                  Verify, flag for review, or reject this batch record.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <BatchStatusPanel
                  batchId={batch.id}
                  batchCode={batch.batch_code}
                  currentStatus={batch.status}
                />
              </CardContent>
            </Card>
          )}
        </div>

        {/* QR Code Card */}
        <div>
          <BatchQrCard
            batchCode={batch.batch_code}
            siteName={batch.mining_sites?.name ?? 'Registered Site'}
            quantityLabel={`${batch.reported_quantity} ${batch.unit}`}
            createdAt={batch.created_at}
          />
        </div>
      </div>

      {/* Documented Traceability Timeline */}
      <Card className="border-slate-200 bg-white shadow-xs">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <Clock className="h-4 w-4 text-blue-700" />
            Documented Batch Event History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!events || events.length === 0 ? (
            <p className="text-xs text-slate-500">No events recorded yet.</p>
          ) : (
            <ol className="relative space-y-4 border-l border-slate-200 pl-5">
              {events.map((ev: any) => (
                <li key={ev.id} className="relative text-xs">
                  <span className="absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full bg-[#D4AF37] ring-4 ring-white" />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900">
                      {ev.event_type.replace(/_/g, ' ')}
                    </span>
                    <span className="text-slate-500">
                      {new Date(ev.created_at).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-0.5 text-slate-700">{ev.description}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Recorded by: {ev.profiles?.full_name ?? 'System'}
                    {ev.quantity ? ` • Qty: ${ev.quantity}g` : ''}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </CardContent>
      </Card>
    </div>
  );
}