import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { SiteForm } from '@/components/sites/site-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default async function NewMiningSitePage() {
  const supabase = await createClient();
  const { data: cooperatives } = await supabase
    .from('organizations')
    .select('id, name')
    .eq('org_type', 'cooperative')
    .eq('is_active', true)
    .order('name');

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/sites"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Mining Sites
      </Link>

      <Card className="border-slate-200 bg-white shadow-xs">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-slate-900">
            Register New Mining Site
          </CardTitle>
          <CardDescription className="text-xs">
            Submitted site details remain unverified until reviewed and approved by an authorized government official.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SiteForm cooperatives={cooperatives ?? []} />
        </CardContent>
      </Card>
    </div>
  );
}