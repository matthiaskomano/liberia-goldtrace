import { createClient } from '@/lib/supabase/server';
import { getCurrentUserProfile } from '@/lib/auth';
import { ReportsClient } from '@/components/reports/reports-client';

export default async function ReportsPage() {
  const profile = await getCurrentUserProfile();
  const supabase = await createClient();

  const canViewActivity = Boolean(
    profile && ['super_admin', 'government_official', 'auditor'].includes(profile.role)
  );

  const [sitesRes, prodRes, batchesRes, txRes, coopsRes, auditRes] = await Promise.all([
    supabase
      .from('mining_sites')
      .select('id, site_reference, name, county, cooperative_id, status, registration_date, organizations(name)')
      .order('created_at', { ascending: false }),
    supabase
      .from('production_records')
      .select('id, production_date, reported_quantity, unit, cooperative_id, mining_sites(name, county), organizations(name)')
      .order('production_date', { ascending: false }),
    supabase
      .from('gold_batches')
      .select('id, batch_code, reported_quantity, remaining_quantity, unit, status, cooperative_id, created_at, mining_sites(name, county), custodian:organizations!gold_batches_current_custodian_org_id_fkey(name)')
      .order('created_at', { ascending: false }),
    supabase
      .from('transactions')
      .select('id, transaction_ref, tx_type, tx_date, quantity, unit, status, seller_org_id, buyer_org_id, gold_batches(batch_code), seller:organizations!transactions_seller_org_id_fkey(name), buyer:organizations!transactions_buyer_org_id_fkey(name)')
      .order('tx_date', { ascending: false }),
    supabase
      .from('organizations')
      .select('id, name')
      .eq('org_type', 'cooperative')
      .order('name'),
    canViewActivity
      ? supabase
          .from('audit_logs')
          .select('id, action, record_type, reason, created_at, profiles(full_name)')
          .order('created_at', { ascending: false })
          .limit(100)
      : Promise.resolve({ data: [] }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Reports &amp; Operational Analytics
        </h1>
        <p className="text-sm text-slate-500">
          Filter authorized traceability records and export official CSV, Excel, or PDF reports.
        </p>
      </div>

      <ReportsClient
        sites={sitesRes.data ?? []}
        production={prodRes.data ?? []}
        batches={batchesRes.data ?? []}
        transactions={txRes.data ?? []}
        auditLogs={auditRes.data ?? []}
        cooperatives={coopsRes.data ?? []}
        canViewActivity={canViewActivity}
      />
    </div>
  );
}