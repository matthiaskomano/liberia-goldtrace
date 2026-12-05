import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { TransactionForm } from '@/components/transactions/transaction-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default async function NewTransactionPage() {
  const supabase = await createClient();

  const [{ data: batchesData }, { data: orgsData }] = await Promise.all([
    supabase
      .from('gold_batches')
      .select(
        'id, batch_code, remaining_quantity, unit, custodian:organizations!gold_batches_current_custodian_org_id_fkey(name)'
      )
      .gt('remaining_quantity', 0)
      .order('created_at', { ascending: false }),
    supabase
      .from('organizations')
      .select('id, name, org_type')
      .eq('is_active', true)
      .order('name'),
  ]);

  const batches = (batchesData ?? []).map((b: any) => ({
    id: b.id,
    batch_code: b.batch_code,
    remaining_quantity: Number(b.remaining_quantity),
    unit: b.unit,
    custodian_name: b.custodian?.name ?? 'Unknown',
  }));

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        href="/transactions"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Transactions
      </Link>

      <Card className="border-slate-200 bg-white shadow-xs">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-slate-900">
            Record Gold Transaction
          </CardTitle>
          <CardDescription className="text-xs">
            Transactions enter Pending Confirmation until the receiving party confirms receipt.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TransactionForm batches={batches} organizations={orgsData ?? []} />
        </CardContent>
      </Card>
    </div>
  );
}