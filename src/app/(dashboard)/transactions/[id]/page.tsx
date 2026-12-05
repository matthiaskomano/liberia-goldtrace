import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUserProfile } from '@/lib/auth';
import { StatusBadge } from '@/components/shared/status-badge';
import { TransactionActionPanel } from '@/components/transactions/transaction-action-panel';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default async function TransactionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await getCurrentUserProfile();
  const supabase = await createClient();

  const { data: tx } = await supabase
    .from('transactions')
    .select(
      `
      *,
      gold_batches(id, batch_code, remaining_quantity, unit),
      seller:organizations!transactions_seller_org_id_fkey(name),
      buyer:organizations!transactions_buyer_org_id_fkey(name)
    `
    )
    .eq('id', id)
    .single();

  if (!tx) notFound();

  const [{ data: confirmations }, { data: revisions }] = await Promise.all([
    supabase
      .from('transaction_confirmations')
      .select('id, decision, comments, confirmed_at, profiles(full_name)')
      .eq('transaction_id', id)
      .order('confirmed_at', { ascending: false }),
    supabase
      .from('transaction_revisions')
      .select('id, previous_status, new_status, reason, revised_at, profiles(full_name)')
      .eq('transaction_id', id)
      .order('revised_at', { ascending: false }),
  ]);

  const canConfirm =
    profile &&
    ['super_admin', 'government_official', 'cooperative_manager', 'gold_dealer'].includes(
      profile.role
    );
  const canReverse =
    profile && ['super_admin', 'government_official'].includes(profile.role);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <Link
            href="/transactions"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Transactions
          </Link>
          <h1 className="font-mono text-2xl font-bold tracking-tight text-slate-900">
            {tx.transaction_ref}
          </h1>
          <p className="text-xs text-slate-500">
            Batch:{' '}
            <Link
              href={`/batches/${tx.gold_batches?.id}`}
              className="font-mono font-semibold text-blue-700 hover:underline"
            >
              {tx.gold_batches?.batch_code}
            </Link>
          </p>
        </div>
        <StatusBadge status={tx.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-slate-200 bg-white shadow-xs">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Transaction Details</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs text-slate-500">Type</p>
              <p className="font-medium capitalize text-slate-900">{tx.tx_type}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Quantity</p>
              <p className="font-semibold text-slate-900">
                {tx.quantity} {tx.unit}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Seller Organization</p>
              <p className="font-medium text-slate-900">{tx.seller?.name ?? '—'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Buyer Organization</p>
              <p className="font-medium text-slate-900">{tx.buyer?.name ?? '—'}</p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs text-slate-500">Notes</p>
              <p className="mt-0.5 text-xs text-slate-700">
                {tx.notes || 'No notes provided.'}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white shadow-xs">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Confirmation &amp; Controlled Reversal
            </CardTitle>
            <CardDescription className="text-xs">
              Completed transfers update batch remaining quantity and custodian automatically.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <TransactionActionPanel
              transactionId={tx.id}
              status={tx.status}
              canConfirm={Boolean(canConfirm)}
              canReverse={Boolean(canReverse)}
            />
          </CardContent>
        </Card>
      </div>

      {/* Confirmations & Revisions History */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-slate-200 bg-white shadow-xs">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Party Confirmations</CardTitle>
          </CardHeader>
          <CardContent>
            {!confirmations || confirmations.length === 0 ? (
              <p className="text-xs text-slate-500">No confirmations recorded yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {confirmations.map((c: any) => (
                  <li key={c.id} className="py-2.5 text-xs">
                    <p className="font-medium text-slate-900">
                      {c.profiles?.full_name ?? 'Authorized Party'} —{' '}
                      <span className="capitalize">{c.decision}</span>
                    </p>
                    <p className="text-slate-500">{new Date(c.confirmed_at).toLocaleString()}</p>
                    {c.comments && <p className="mt-1 text-slate-600">&ldquo;{c.comments}&rdquo;</p>}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white shadow-xs">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Reversal / Revision History</CardTitle>
          </CardHeader>
          <CardContent>
            {!revisions || revisions.length === 0 ? (
              <p className="text-xs text-slate-500">No reversals or revisions recorded.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {revisions.map((r: any) => (
                  <li key={r.id} className="py-2.5 text-xs">
                    <p className="font-medium text-slate-900">
                      {r.profiles?.full_name ?? 'Official'} changed {r.previous_status} &rarr;{' '}
                      {r.new_status}
                    </p>
                    <p className="text-slate-500">{new Date(r.revised_at).toLocaleString()}</p>
                    <p className="mt-1 text-slate-600">Reason: &ldquo;{r.reason}&rdquo;</p>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}