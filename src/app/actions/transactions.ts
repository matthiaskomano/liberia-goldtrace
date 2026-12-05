'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUserProfile } from '@/lib/auth';

const createTxSchema = z.object({
  batch_id: z.string().uuid('Select a valid gold batch'),
  buyer_org_id: z.string().uuid('Select a valid buyer organization'),
  tx_type: z.enum(['purchase', 'sale', 'transfer']),
  quantity: z.coerce.number().positive('Quantity must be greater than 0'),
  unit: z.enum(['grams', 'kilograms']),
  notes: z.string().optional(),
});

function toGrams(qty: number, unit: 'grams' | 'kilograms') {
  return unit === 'kilograms' ? qty * 1000 : qty;
}

function fromGrams(grams: number, unit: 'grams' | 'kilograms') {
  return unit === 'kilograms' ? grams / 1000 : grams;
}

export async function createTransactionAction(formData: FormData) {
  const profile = await getCurrentUserProfile();
  if (
    !profile ||
    !['super_admin', 'cooperative_manager', 'gold_dealer'].includes(profile.role)
  ) {
    return { error: 'You are not authorized to record transactions.' };
  }

  const parsed = createTxSchema.safeParse({
    batch_id: formData.get('batch_id'),
    buyer_org_id: formData.get('buyer_org_id'),
    tx_type: formData.get('tx_type'),
    quantity: formData.get('quantity'),
    unit: formData.get('unit') || 'grams',
    notes: formData.get('notes') || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid transaction data.' };
  }

  const supabase = await createClient();

  const { data: batch, error: batchError } = await supabase
    .from('gold_batches')
    .select('id, batch_code, remaining_quantity, unit, current_custodian_org_id, status')
    .eq('id', parsed.data.batch_id)
    .single();

  if (batchError || !batch) {
    return { error: 'Selected gold batch was not found or is not accessible.' };
  }

  if (batch.current_custodian_org_id === parsed.data.buyer_org_id) {
    return { error: 'Buyer organization cannot be the same as the current custodian.' };
  }

  const availableGrams = toGrams(Number(batch.remaining_quantity), batch.unit);
  const requestedGrams = toGrams(parsed.data.quantity, parsed.data.unit);

  if (requestedGrams > availableGrams) {
    return {
      error: `Requested quantity (${requestedGrams}g) exceeds batch remaining quantity (${availableGrams}g).`,
    };
  }

  const txRef = `TX-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

  const { data: tx, error } = await supabase
    .from('transactions')
    .insert({
      transaction_ref: txRef,
      batch_id: batch.id,
      seller_org_id: batch.current_custodian_org_id,
      buyer_org_id: parsed.data.buyer_org_id,
      tx_type: parsed.data.tx_type,
      quantity: parsed.data.quantity,
      unit: parsed.data.unit,
      status: 'pending_confirmation',
      notes: parsed.data.notes || null,
      recorded_by: profile.id,
    })
    .select('id, transaction_ref')
    .single();

  if (error) {
    return { error: error.message };
  }

  await supabase.from('audit_logs').insert({
    user_id: profile.id,
    action: 'TRANSACTION_CREATED',
    record_type: 'transaction',
    record_id: tx.id,
    new_values: {
      transaction_ref: tx.transaction_ref,
      batch_code: batch.batch_code,
      quantity: parsed.data.quantity,
      unit: parsed.data.unit,
      tx_type: parsed.data.tx_type,
    },
  });

  revalidatePath('/transactions');
  revalidatePath('/dashboard');
  redirect(`/transactions/${tx.id}`);
}

export async function decideTransactionAction(input: {
  transactionId: string;
  decision: 'confirmed' | 'rejected';
  comments: string;
}) {
  const profile = await getCurrentUserProfile();
  if (
    !profile ||
    !['super_admin', 'government_official', 'cooperative_manager', 'gold_dealer'].includes(
      profile.role
    )
  ) {
    return { error: 'You are not authorized to confirm or reject transactions.' };
  }

  const supabase = await createClient();

  const { data: tx, error: txErr } = await supabase
    .from('transactions')
    .select('*, gold_batches(id, batch_code, remaining_quantity, unit, current_custodian_org_id)')
    .eq('id', input.transactionId)
    .single();

  if (txErr || !tx) {
    return { error: 'Transaction not found.' };
  }

  if (tx.status !== 'pending_confirmation') {
    return { error: 'Only transactions pending confirmation can be decided.' };
  }

  const batch = tx.gold_batches;
  const actorOrgId = profile.organizations[0]?.id ?? tx.buyer_org_id;

  if (input.decision === 'rejected') {
    await supabase
      .from('transactions')
      .update({ status: 'rejected', updated_at: new Date().toISOString() })
      .eq('id', tx.id);

    await supabase.from('transaction_confirmations').insert({
      transaction_id: tx.id,
      confirmed_by: profile.id,
      organization_id: actorOrgId,
      decision: 'rejected',
      comments: input.comments || null,
    });

    await supabase.from('audit_logs').insert({
      user_id: profile.id,
      action: 'TRANSACTION_REJECTED',
      record_type: 'transaction',
      record_id: tx.id,
      previous_values: { status: tx.status },
      new_values: { status: 'rejected' },
      reason: input.comments || 'Transaction rejected by party',
    });

    revalidatePath(`/transactions/${tx.id}`);
    revalidatePath('/transactions');
    return { success: true };
  }

  // Confirmed: verify remaining quantity is still sufficient
  const availableGrams = toGrams(Number(batch.remaining_quantity), batch.unit);
  const txGrams = toGrams(Number(tx.quantity), tx.unit);

  if (txGrams > availableGrams) {
    return {
      error: `Cannot complete: batch only has ${availableGrams}g remaining.`,
    };
  }

  const newRemainingGrams = Math.max(0, availableGrams - txGrams);
  const newRemainingInBatchUnit =
    Math.round(fromGrams(newRemainingGrams, batch.unit) * 10000) / 10000;

  const isFullTransfer = newRemainingGrams === 0;
  const nextBatchStatus = isFullTransfer
    ? tx.tx_type === 'sale'
      ? 'sold'
      : 'transferred'
    : 'verified';

  // 1. Update batch remaining quantity (and custodian if full transfer)
  const { error: batchUpdateErr } = await supabase
    .from('gold_batches')
    .update({
      remaining_quantity: newRemainingInBatchUnit,
      current_custodian_org_id: isFullTransfer
        ? tx.buyer_org_id
        : batch.current_custodian_org_id,
      status: nextBatchStatus,
      updated_at: new Date().toISOString(),
    })
    .eq('id', batch.id);

  if (batchUpdateErr) {
    return { error: batchUpdateErr.message };
  }

  // 2. Mark transaction completed
  await supabase
    .from('transactions')
    .update({ status: 'completed', updated_at: new Date().toISOString() })
    .eq('id', tx.id);

  // 3. Log confirmation, batch event, and audit trail
  await supabase.from('transaction_confirmations').insert({
    transaction_id: tx.id,
    confirmed_by: profile.id,
    organization_id: actorOrgId,
    decision: 'confirmed',
    comments: input.comments || null,
  });

  await supabase.from('batch_events').insert({
    batch_id: batch.id,
    event_type: isFullTransfer ? 'BATCH_TRANSFERRED' : 'PARTIAL_TRANSFER_COMPLETED',
    description: isFullTransfer
      ? `Full ${tx.tx_type} (${tx.quantity} ${tx.unit}) completed. Custody updated.`
      : `Partial ${tx.tx_type} (${tx.quantity} ${tx.unit}) completed. Remaining: ${newRemainingInBatchUnit} ${batch.unit}.`,
    actor_id: profile.id,
    actor_org_id: actorOrgId,
    previous_custodian_org_id: tx.seller_org_id,
    new_custodian_org_id: tx.buyer_org_id,
    quantity: tx.quantity,
    reference_number: tx.transaction_ref,
  });

  await supabase.from('audit_logs').insert({
    user_id: profile.id,
    action: 'TRANSACTION_COMPLETED',
    record_type: 'transaction',
    record_id: tx.id,
    previous_values: { status: tx.status, remaining_quantity: batch.remaining_quantity },
    new_values: { status: 'completed', remaining_quantity: newRemainingInBatchUnit },
    reason: input.comments || 'Party confirmation completed',
  });

  revalidatePath(`/transactions/${tx.id}`);
  revalidatePath('/transactions');
  revalidatePath(`/batches/${batch.id}`);
  revalidatePath('/dashboard');
  return { success: true };
}

export async function reverseTransactionAction(input: {
  transactionId: string;
  reason: string;
}) {
  const profile = await getCurrentUserProfile();
  if (!profile || !['super_admin', 'government_official'].includes(profile.role)) {
    return { error: 'Only super administrators or government officials can reverse completed transactions.' };
  }

  if (!input.reason || input.reason.trim().length < 5) {
    return { error: 'Provide a clear reason (at least 5 characters) for reversing this transaction.' };
  }

  const supabase = await createClient();

  const { data: tx, error: txErr } = await supabase
    .from('transactions')
    .select('*, gold_batches(id, batch_code, remaining_quantity, reported_quantity, unit)')
    .eq('id', input.transactionId)
    .single();

  if (txErr || !tx || tx.status !== 'completed') {
    return { error: 'Only completed transactions can be reversed.' };
  }

  const batch = tx.gold_batches;
  const restoredGrams =
    toGrams(Number(batch.remaining_quantity), batch.unit) +
    toGrams(Number(tx.quantity), tx.unit);
  const maxGrams = toGrams(Number(batch.reported_quantity), batch.unit);
  const finalGrams = Math.min(restoredGrams, maxGrams);
  const finalQty = Math.round(fromGrams(finalGrams, batch.unit) * 10000) / 10000;

  // 1. Restore batch remaining quantity and seller custody
  await supabase
    .from('gold_batches')
    .update({
      remaining_quantity: finalQty,
      current_custodian_org_id: tx.seller_org_id,
      status: 'verified',
      updated_at: new Date().toISOString(),
    })
    .eq('id', batch.id);

  // 2. Mark transaction cancelled and log immutable revision
  await supabase
    .from('transactions')
    .update({ status: 'cancelled', updated_at: new Date().toISOString() })
    .eq('id', tx.id);

  await supabase.from('transaction_revisions').insert({
    transaction_id: tx.id,
    revised_by: profile.id,
    previous_status: 'completed',
    new_status: 'cancelled',
    reason: input.reason.trim(),
  });

  await supabase.from('batch_events').insert({
    batch_id: batch.id,
    event_type: 'TRANSACTION_REVERSED',
    description: `Transaction ${tx.transaction_ref} reversed. Reason: ${input.reason.trim()}`,
    actor_id: profile.id,
    quantity: tx.quantity,
    reference_number: tx.transaction_ref,
  });

  await supabase.from('audit_logs').insert({
    user_id: profile.id,
    action: 'TRANSACTION_REVERSED',
    record_type: 'transaction',
    record_id: tx.id,
    previous_values: { status: 'completed' },
    new_values: { status: 'cancelled', restored_batch_quantity: finalQty },
    reason: input.reason.trim(),
  });

  revalidatePath(`/transactions/${tx.id}`);
  revalidatePath('/transactions');
  revalidatePath(`/batches/${batch.id}`);
  revalidatePath('/dashboard');
  return { success: true };
}