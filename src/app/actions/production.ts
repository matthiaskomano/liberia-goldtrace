'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUserProfile } from '@/lib/auth';

const createProductionSchema = z.object({
  site_id: z.string().uuid('Select a valid mining site'),
  production_date: z.string().min(1, 'Production date is required'),
  reported_quantity: z.coerce.number().positive('Quantity must be greater than 0'),
  unit: z.enum(['grams', 'kilograms']),
  notes: z.string().optional(),
});

const correctProductionSchema = z.object({
  record_id: z.string().uuid(),
  new_quantity: z.coerce.number().positive('Quantity must be greater than 0'),
  new_unit: z.enum(['grams', 'kilograms']),
  reason: z.string().min(5, 'Provide a clear reason (at least 5 characters) for this correction'),
});

export async function createProductionRecordAction(formData: FormData) {
  const profile = await getCurrentUserProfile();
  if (
    !profile ||
    !['super_admin', 'cooperative_manager', 'miner_operator'].includes(profile.role)
  ) {
    return { error: 'You are not authorized to submit production records.' };
  }

  const parsed = createProductionSchema.safeParse({
    site_id: formData.get('site_id'),
    production_date: formData.get('production_date'),
    reported_quantity: formData.get('reported_quantity'),
    unit: formData.get('unit') || 'grams',
    notes: formData.get('notes') || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid production data.' };
  }

  const supabase = await createClient();

  // Derive cooperative_id from the selected mining site to prevent tampering
  const { data: site, error: siteError } = await supabase
    .from('mining_sites')
    .select('id, cooperative_id, name')
    .eq('id', parsed.data.site_id)
    .single();

  if (siteError || !site) {
    return { error: 'Selected mining site was not found or is not accessible.' };
  }

  const { data: record, error } = await supabase
    .from('production_records')
    .insert({
      site_id: site.id,
      cooperative_id: site.cooperative_id,
      production_date: parsed.data.production_date,
      reported_quantity: parsed.data.reported_quantity,
      unit: parsed.data.unit,
      recorded_by: profile.id,
      notes: parsed.data.notes || null,
    })
    .select('id')
    .single();

  if (error) {
    return { error: error.message };
  }

  await supabase.from('audit_logs').insert({
    user_id: profile.id,
    action: 'PRODUCTION_RECORD_CREATED',
    record_type: 'production_record',
    record_id: record.id,
    new_values: { ...parsed.data, cooperative_id: site.cooperative_id },
  });

  revalidatePath('/production');
  revalidatePath('/dashboard');
  redirect(`/production/${record.id}`);
}

export async function correctProductionRecordAction(formData: FormData) {
  const profile = await getCurrentUserProfile();
  if (
    !profile ||
    !['super_admin', 'government_official', 'cooperative_manager'].includes(profile.role)
  ) {
    return { error: 'You are not authorized to correct production records.' };
  }

  const parsed = correctProductionSchema.safeParse({
    record_id: formData.get('record_id'),
    new_quantity: formData.get('new_quantity'),
    new_unit: formData.get('new_unit'),
    reason: formData.get('reason'),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid correction data.' };
  }

  const supabase = await createClient();

  const { data: existing, error: fetchError } = await supabase
    .from('production_records')
    .select('id, reported_quantity, unit')
    .eq('id', parsed.data.record_id)
    .single();

  if (fetchError || !existing) {
    return { error: 'Production record not found.' };
  }

  // 1. Insert immutable revision record first
  const { error: revError } = await supabase
    .from('production_record_revisions')
    .insert({
      production_record_id: existing.id,
      changed_by: profile.id,
      previous_quantity: existing.reported_quantity,
      new_quantity: parsed.data.new_quantity,
      previous_unit: existing.unit,
      new_unit: parsed.data.new_unit,
      reason: parsed.data.reason,
    });

  if (revError) {
    return { error: revError.message };
  }

  // 2. Update current value on production_records
  const { error: updateError } = await supabase
    .from('production_records')
    .update({
      reported_quantity: parsed.data.new_quantity,
      unit: parsed.data.new_unit,
      updated_at: new Date().toISOString(),
    })
    .eq('id', existing.id);

  if (updateError) {
    return { error: updateError.message };
  }

  // 3. Append audit log
  await supabase.from('audit_logs').insert({
    user_id: profile.id,
    action: 'PRODUCTION_RECORD_CORRECTED',
    record_type: 'production_record',
    record_id: existing.id,
    previous_values: {
      reported_quantity: existing.reported_quantity,
      unit: existing.unit,
    },
    new_values: {
      reported_quantity: parsed.data.new_quantity,
      unit: parsed.data.new_unit,
    },
    reason: parsed.data.reason,
  });

  revalidatePath(`/production/${existing.id}`);
  revalidatePath('/production');
  revalidatePath('/dashboard');
  return { success: true };
}