import Link from 'next/link';
import { Plus, Search, ArrowLeftRight } from 'lucide-react';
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

const TX_STATUSES = [
  'draft',
  'submitted',
  'pending_confirmation',
  'completed',
  'rejected',
  'cancelled',
];

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const params = await searchParams;
  const profile = await getCurrentUserProfile();
  const supabase = await createClient();

  let query = supabase
    .from('transactions')
    .select(
      `
      id, transaction_ref, tx_type, tx_date, quantity, unit, status,
      gold_batches(batch_code),
      seller:organizations!transactions_seller_org_id_fkey(name),
      buyer:organizations!transactions_buyer_org_id_fkey(name)
    `
    )
    .order('tx_date', { ascending: false });

  if (params.status) query = query.eq('status', params.status);
  if (params.q) query = query.ilike('transaction_ref', `%${params.q}%`);

  const { data: transactions } = await query;
  const canCreate =
    profile &&
    ['super_admin', 'cooperative_manager', 'gold_dealer'].includes(profile.role);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Transaction Management
          </h1>
          <p className="text-sm text-slate-500">
            Record and confirm gold purchases, sales, and documented custody transfers.
          </p>
        </div>
        {canCreate && (
          <Link href="/transactions/new">
            <Button className="bg-blue-700 text-white hover:bg-blue-800">
              <Plus className="mr-2 h-4 w-4" />
              Record Transaction
            </Button>
          </Link>
        )}
      </div>

      {/* Filters */}
      <Card className="border-slate-200 bg-white shadow-xs">
        <CardContent className="p-4">
          <form className="grid gap-3 sm:grid-cols-3">
            <div className="relative sm:col-span-2">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                name="q"
                defaultValue={params.q ?? ''}
                placeholder="Search by Transaction Ref (e.g. TX-2026-0001)..."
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
                {TX_STATUSES.map((s) => (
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

      {/* Transactions Table */}
      <Card className="border-slate-200 bg-white shadow-xs">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reference</TableHead>
                <TableHead>Batch</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Seller &rarr; Buyer</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!transactions || transactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-10 text-center text-sm text-slate-500">
                    No transactions found.
                  </TableCell>
                </TableRow>
              ) : (
                transactions.map((tx: any) => (
                  <TableRow key={tx.id}>
                    <TableCell className="font-mono text-xs font-semibold text-slate-900">
                      <span className="inline-flex items-center gap-1.5">
                        <ArrowLeftRight className="h-3.5 w-3.5 text-blue-600" />
                        {tx.transaction_ref}
                      </span>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-slate-700">
                      {tx.gold_batches?.batch_code ?? '—'}
                    </TableCell>
                    <TableCell className="text-xs capitalize text-slate-700">
                      {tx.tx_type}
                    </TableCell>
                    <TableCell className="text-xs text-slate-600">
                      {tx.seller?.name ?? '—'} &rarr; {tx.buyer?.name ?? '—'}
                    </TableCell>
                    <TableCell className="text-xs font-semibold text-slate-900">
                      {tx.quantity} {tx.unit}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={tx.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Link
                        href={`/transactions/${tx.id}`}
                        className="text-xs font-medium text-blue-700 hover:underline"
                      >
                        View &amp; Confirm &rarr;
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