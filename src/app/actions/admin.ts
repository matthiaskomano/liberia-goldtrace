'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getCurrentUserProfile } from '@/lib/auth';
import { AppRole } from '@/types/roles';

async function requireSuperAdmin() {
  const profile = await getCurrentUserProfile();
  if (!profile || profile.role !== 'super_admin') {
    return null;
  }
  return profile;
}

const createOrgSchema = z.object({
  name: z.string().min(2, 'Organization name is required'),
  org_type: z.enum(['government', 'cooperative', 'dealer', 'audit_body']),
  registration_number: z.string().min(2, 'Registration number is required'),
  county: z.string().optional(),
  contact_email: z.string().email('Enter a valid email').optional().or(z.literal('')),
  contact_phone: z.string().optional(),
});

export async function createOrganizationAction(formData: FormData) {
  const admin = await requireSuperAdmin();
  if (!admin) return { error: 'Super Administrator access required.' };

  const parsed = createOrgSchema.safeParse({
    name: formData.get('name'),
    org_type: formData.get('org_type'),
    registration_number: formData.get('registration_number'),
    county: formData.get('county') || undefined,
    contact_email: formData.get('contact_email') || undefined,
    contact_phone: formData.get('contact_phone') || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid organization data.' };
  }

  const supabase = await createClient();
  const { data: org, error } = await supabase
    .from('organizations')
    .insert({
      name: parsed.data.name,
      org_type: parsed.data.org_type,
      registration_number: parsed.data.registration_number,
      county: parsed.data.county || null,
      contact_email: parsed.data.contact_email || null,
      contact_phone: parsed.data.contact_phone || null,
    })
    .select('id, name')
    .single();

  if (error) return { error: error.message };

  await supabase.from('audit_logs').insert({
    user_id: admin.id,
    action: 'ORGANIZATION_CREATED',
    record_type: 'organization',
    record_id: org.id,
    new_values: parsed.data,
  });

  revalidatePath('/admin');
  return { success: true };
}

const createUserSchema = z.object({
  full_name: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid email is required'),
  password: z.string().min(8, 'Temporary password must be at least 8 characters'),
  role: z.enum([
    'super_admin',
    'government_official',
    'cooperative_manager',
    'miner_operator',
    'gold_dealer',
    'auditor',
  ]),
  organization_id: z.string().uuid('Select an organization').optional().or(z.literal('')),
});

export async function createUserAction(formData: FormData) {
  const admin = await requireSuperAdmin();
  if (!admin) return { error: 'Super Administrator access required.' };

  const parsed = createUserSchema.safeParse({
    full_name: formData.get('full_name'),
    email: formData.get('email'),
    password: formData.get('password'),
    role: formData.get('role'),
    organization_id: formData.get('organization_id') || '',
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid user data.' };
  }

  const supabaseAdmin = createAdminClient();

  // 1. Create Auth user
  const { data: created, error: authErr } = await supabaseAdmin.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
    user_metadata: { full_name: parsed.data.full_name },
  });

  if (authErr || !created.user) {
    return { error: authErr?.message ?? 'Failed to create user account.' };
  }

  const newUserId = created.user.id;

  // 2. Upsert profile with assigned role
  const { error: profileErr } = await supabaseAdmin.from('profiles').upsert({
    id: newUserId,
    full_name: parsed.data.full_name,
    email: parsed.data.email,
    role: parsed.data.role,
    is_active: true,
  });

  if (profileErr) return { error: profileErr.message };

  // 3. Assign organization membership if selected
  if (parsed.data.organization_id) {
    await supabaseAdmin.from('organization_members').insert({
      organization_id: parsed.data.organization_id,
      user_id: newUserId,
      is_primary: true,
    });
  }

  // 4. Audit log
  const supabase = await createClient();
  await supabase.from('audit_logs').insert({
    user_id: admin.id,
    action: 'USER_PROVISIONED',
    record_type: 'profile',
    record_id: newUserId,
    new_values: {
      email: parsed.data.email,
      role: parsed.data.role,
      organization_id: parsed.data.organization_id || null,
    },
  });

  revalidatePath('/admin');
  return { success: true };
}

export async function updateUserAccessAction(input: {
  userId: string;
  previousRole: AppRole;
  newRole: AppRole;
  previousActive: boolean;
  newActive: boolean;
}) {
  const admin = await requireSuperAdmin();
  if (!admin) return { error: 'Super Administrator access required.' };

  if (input.userId === admin.id && !input.newActive) {
    return { error: 'You cannot deactivate your own active administrator account.' };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from('profiles')
    .update({
      role: input.newRole,
      is_active: input.newActive,
      updated_at: new Date().toISOString(),
    })
    .eq('id', input.userId);

  if (error) return { error: error.message };

  await supabase.from('audit_logs').insert({
    user_id: admin.id,
    action: 'USER_PERMISSIONS_UPDATED',
    record_type: 'profile',
    record_id: input.userId,
    previous_values: { role: input.previousRole, is_active: input.previousActive },
    new_values: { role: input.newRole, is_active: input.newActive },
    reason: 'Administrator role/status update',
  });

  revalidatePath('/admin');
  return { success: true };
}