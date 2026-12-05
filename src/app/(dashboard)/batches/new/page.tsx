import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { BatchForm } from '@/components/batches/batch-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default async function NewGoldBatchPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from('production_records')
    .select('id, production_date, reported_quantity, unit, mining_sites(name, site_reference)')
    .order('production_date', { ascending: false })
    .limit(50);

  const records = (data ?? []).map((r: any) => ({
    id: r.id,
    production_date: r.production_date,
    reported_quantity: Number(r.reported_quantity),
    unit: r.unit,
    site_name: r.mining_sites?.name ?? 'Unknown Site',
    site_reference: r.mining_sites?.site_reference ?? '—',
  }));

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        href="/batches"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Gold Batches
      </Link>

      <Card className="border-slate-200 bg-white shadow-xs">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-slate-900">
            Create New Gold Batch
          </CardTitle>
          <CardDescription className="text-xs">
            Link a recorded production output to a unique, QR-traceable gold batch.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <BatchForm records={records} />
        </CardContent>
      </Card>
    </div>
  );
}