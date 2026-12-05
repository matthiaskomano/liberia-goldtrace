'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUserProfile } from '@/lib/auth';

const createSiteSchema = z.object({
  site_reference: z.string().min(3, 'Site reference is required'),
  name: z.string().min(3, 'Site name is required'),
  county: z.string().min(2, 'County is required'),
  district: z.string().min(2, 'District is required'),
  community: z.string().optional(),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  cooperative_id: z.string().uuid('Select a valid cooperative'),
  description: z.string().optional(),
  status: z.enum(['draft', 'submitted', 'pending_review']).default('pending_review'),
});

export async function createMiningSiteAction(formData: FormData) {
  const profile = await getCurrentUserProfile();
  if (!profile || !['super_admin', 'cooperative_manager'].includes(profile.role)) {
    return { error: 'You are not authorized to register mining sites.' };
  }

  const parsed = createSiteSchema.safeParse({
    site_reference: formData.get('site_reference'),
    name: formData.get('name'),
    county: formData.get('county'),
    district: formData.get('district'),
    community: formData.get('community') || undefined,
    latitude: formData.get('latitude'),
    longitude: formData.get('longitude'),
    cooperative_id: formData.get('cooperative_id'),
    description: formData.get('description') || undefined,
    status: formData.get('status') || 'pending_review',
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid form data.' };
  }

  const supabase = await createClient();
  const { data: site, error } = await supabase
    .from('mining_sites')
    .insert({
      ...parsed.data,
      submitted_by: profile.id,
    })
    .select('id, site_reference, name')
    .single();

  if (error) {
    return { error: error.message };
  }

  await supabase.from('audit_logs').insert({
    user_id: profile.id,
    action: 'MINING_SITE_CREATED',
    record_type: 'mining_site',
    record_id: site.id,
    new_values: parsed.data,
  });

  revalidatePath('/sites');
  revalidatePath('/map');
  revalidatePath('/dashboard');
  redirect(`/sites/${site.id}`);
}

export async function reviewMiningSiteAction(input: {
  siteId: string;
  previousStatus: string;
  newStatus: 'under_review' | 'verified' | 'rejected' | 'suspended' | 'pending_review';
  comments: string;
}) {
  const profile = await getCurrentUserProfile();
  if (!profile || !['super_admin', 'government_official'].includes(profile.role)) {
    return { error: 'Only authorized government officials or admins can review sites.' };
  }

  const supabase = await createClient();

  const updatePayload: Record<string, unknown> = {
    status: input.newStatus,
    updated_at: new Date().toISOString(),
  };

  if (input.newStatus === 'verified') {
    updatePayload.verified_by = profile.id;
    updatePayload.verified_at = new Date().toISOString();
  }

  const { error: updateError } = await supabase
    .from('mining_sites')
    .update(updatePayload)
    .eq('id', input.siteId);

  if (updateError) {
    return { error: updateError.message };
  }

  await supabase.from('mining_site_reviews').insert({
    site_id: input.siteId,
    reviewer_id: profile.id,
    previous_status: input.previousStatus,
    new_status: input.newStatus,
    comments: input.comments || null,
  });

  await supabase.from('audit_logs').insert({
    user_id: profile.id,
    action: 'MINING_SITE_REVIEWED',
    record_type: 'mining_site',
    record_id: input.siteId,
    previous_values: { status: input.previousStatus },
    new_values: { status: input.newStatus },
    reason: input.comments || 'Official status review',
  });

  revalidatePath(`/sites/${input.siteId}`);
  revalidatePath('/sites');
  revalidatePath('/map');
  revalidatePath('/dashboard');
  return { success: true };
}