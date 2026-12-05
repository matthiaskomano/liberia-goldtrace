import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUserProfile } from '@/lib/auth';
import { AdminClient } from '@/components/admin/admin-client';

export default async function AdminPage() {
  const profile = await getCurrentUserProfile();
  if (!profile || profile.role !== 'super_admin') {
    redirect('/dashboard');
  }

  const supabase = await createClient();

  const [usersRes, orgsRes, auditRes] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, full_name, email, role, is_active, created_at')
      .order('created_at', { ascending: false }),
    supabase
      .from('organizations')
      .select('id, name, org_type, registration_number, county, is_active')
      .order('name'),
    supabase
      .from('audit_logs')
      .select('id, action, record_type, reason, created_at, profiles(full_name)')
      .order('created_at', { ascending: false })
      .limit(100),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          System Administration
        </h1>
        <p className="text-sm text-slate-500">
          Manage user accounts, role permissions, registered organizations, and system audit logs.
        </p>
      </div>

      <AdminClient
        users={usersRes.data ?? []}
        organizations={orgsRes.data ?? []}
        auditLogs={auditRes.data ?? []}
      />
    </div>
  );
}