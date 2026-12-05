import { createClient } from '@/lib/supabase/server';
import { AppRole } from '@/types/roles';

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  role: AppRole;
  is_active: boolean;
  organizations: { id: string; name: string; org_type: string }[];
}

export async function getCurrentUserProfile(): Promise<UserProfile | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, role, is_active')
    .eq('id', user.id)
    .single();

  if (error || !profile) return null;

  const { data: memberships } = await supabase
    .from('organization_members')
    .select('organizations ( id, name, org_type )')
    .eq('user_id', user.id);

  const organizations =
    memberships
      ?.map((m: any) => m.organizations)
      .filter(Boolean) ?? [];

  return {
    id: profile.id,
    full_name: profile.full_name,
    email: profile.email,
    role: profile.role as AppRole,
    is_active: profile.is_active,
    organizations,
  };
}