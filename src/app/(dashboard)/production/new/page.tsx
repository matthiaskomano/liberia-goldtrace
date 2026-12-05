import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { ProductionForm } from '@/components/production/production-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default async function NewProductionPage() {
  const supabase = await createClient();
  const { data: sites } = await supabase
    .from('mining_sites')
    .select('id, name, site_reference, county')
    .order('name');

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        href="/production"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Production Records
      </Link>

      <Card className="border-slate-200 bg-white shadow-xs">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-slate-900">
            Record Gold Production
          </CardTitle>
          <CardDescription className="text-xs">
            Enter reported output for a registered mining site. All future edits require a logged correction reason.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProductionForm sites={sites ?? []} />
        </CardContent>
      </Card>
    </div>
  );
}