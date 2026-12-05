import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { StatusBadge } from '@/components/shared/status-badge';
import {
  TraceabilityTimeline,
  TimelineEntry,
} from '@/components/batches/traceability-timeline';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default async function BatchTraceabilityPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: batch } = await supabase
    .from('gold_batches')
    .select(
      `
      *,
      mining_sites(id, site_reference, name, county, district, status, created_at),
      production_records(id, production_date, reported_quantity, unit, created_at),
      cooperative:organizations!gold_batches_cooperative_id_fkey(name),
      custodian:organizations!gold_batches_current_custodian_org_id_fkey(name)
    `
    )
    .eq('id', id)
    .single();

  if (!batch) notFound();

  const [{ data: events }, { data: transactions }] = await Promise.all([
    supabase
      .from('batch_events')
      .select('id, event_type, description, quantity, reference_number, created_at, profiles(full_name)')
      .eq('batch_id', id)
      .order('created_at', { ascending: true }),
    supabase
      .from('transactions')
      .select(
        `
        id, transaction_ref, tx_type, tx_date, quantity, unit, status,
        seller:organizations!transactions_seller_org_id_fkey(name),
        buyer:organizations!transactions_buyer_org_id_fkey(name)
      `
      )
      .eq('batch_id', id)
      .order('tx_date', { ascending: true }),
  ]);

  const entries: TimelineEntry[] = [];

  // 1. Mining Site Registration
  if (batch.mining_sites) {
    entries.push({
      id: `site-${batch.mining_sites.id}`,
      timestamp: batch.mining_sites.created_at,
      title: '1. Mining Site Registered',
      description: `${batch.mining_sites.name} (${batch.mining_sites.county}, ${batch.mining_sites.district}) registered under ${batch.cooperative?.name ?? 'cooperative'}.`,
      organization: batch.cooperative?.name,
      reference: batch.mining_sites.site_reference,
      status: batch.mining_sites.status,
      category: 'site',
    });
  }

  // 2. Production Recorded
  if (batch.production_records) {
    entries.push({
      id: `prod-${batch.production_records.id}`,
      timestamp: batch.production_records.created_at,
      title: '2. Gold Production Recorded',
      description: `Production logged for date ${batch.production_records.production_date}.`,
      organization: batch.cooperative?.name,
      quantity: `${batch.production_records.reported_quantity} ${batch.production_records.unit}`,
      category: 'production',
    });
  }

  // 3. Batch Events (Creation, Verification, Reviews)
  for (const ev of events ?? []) {
    const isVerification = ev.event_type.includes('VERIFIED') || ev.event_type.includes('REVIEW');
    entries.push({
      id: `ev-${ev.id}`,
      timestamp: ev.created_at,
      title: ev.event_type.replace(/_/g, ' '),
      description: ev.description,
      actor: (ev as any).profiles?.full_name,
      quantity: ev.quantity ? `${ev.quantity} ${batch.unit}` : undefined,
      reference: ev.reference_number ?? undefined,
      category: isVerification ? 'verification' : 'batch',
    });
  }

  // 4. Documented Transactions
  for (const tx of transactions ?? []) {
    entries.push({
      id: `tx-${tx.id}`,
      timestamp: tx.tx_date,
      title: `Transaction (${tx.tx_type.toUpperCase()})`,
      description: `From ${(tx as any).seller?.name ?? 'Seller'} to ${(tx as any).buyer?.name ?? 'Buyer'}.`,
      quantity: `${tx.quantity} ${tx.unit}`,
      reference: tx.transaction_ref,
      status: tx.status,
      category: 'transaction',
    });
  }

  entries.sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <Link
            href={`/batches/${batch.id}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Batch Details
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Complete Gold Traceability
          </h1>
          <p className="font-mono text-xs text-slate-500">
            {batch.batch_code} &bull; Current Custodian: {batch.custodian?.name ?? '—'}
          </p>
        </div>
        <StatusBadge status={batch.status} />
      </div>

      <Card className="border-slate-200 bg-white shadow-xs">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Chronological Custody &amp; Verification Timeline
          </CardTitle>
          <CardDescription className="text-xs">
            Documented history from registered mining site to current custodian.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TraceabilityTimeline entries={entries} />
        </CardContent>
      </Card>
    </div>
  );
}