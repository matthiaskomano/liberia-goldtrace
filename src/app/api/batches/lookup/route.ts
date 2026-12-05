import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

function extractBatchCode(raw: string): string | null {
  const trimmed = raw.trim();
  // Match GTB-YYYY-XXXXXX anywhere in a raw string or URL
  const match = trimmed.match(/GTB-\d{4}-\d{6}/i);
  return match ? match[0].toUpperCase() : null;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawCode = searchParams.get('code') ?? '';
  const batchCode = extractBatchCode(rawCode);

  if (!batchCode) {
    return NextResponse.json(
      { error: 'Invalid QR code or Batch ID format. Expected format: GTB-YYYY-000001.' },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  // RLS automatically restricts access to authorized roles/organizations
  const { data: batch, error } = await supabase
    .from('gold_batches')
    .select(
      `
      id,
      batch_code,
      reported_quantity,
      remaining_quantity,
      unit,
      status,
      created_at,
      verified_at,
      mining_sites (
        id,
        site_reference,
        name,
        county,
        district,
        status,
        registration_date
      ),
      production_records (
        id,
        production_date,
        reported_quantity,
        unit
      ),
      cooperative:organizations!gold_batches_cooperative_id_fkey ( name ),
      custodian:organizations!gold_batches_current_custodian_org_id_fkey ( name )
    `
    )
    .eq('batch_code', batchCode)
    .maybeSingle();

  if (error || !batch) {
    return NextResponse.json(
      {
        error:
          'Batch record not found or you do not have permission to view this batch.',
      },
      { status: 404 }
    );
  }

  const [{ data: events }, { data: transactions }] = await Promise.all([
    supabase
      .from('batch_events')
      .select('id, event_type, description, quantity, reference_number, created_at, profiles(full_name)')
      .eq('batch_id', batch.id)
      .order('created_at', { ascending: true }),
    supabase
      .from('transactions')
      .select(
        `
        id,
        transaction_ref,
        tx_type,
        tx_date,
        quantity,
        unit,
        status,
        seller:organizations!transactions_seller_org_id_fkey(name),
        buyer:organizations!transactions_buyer_org_id_fkey(name)
      `
      )
      .eq('batch_id', batch.id)
      .order('tx_date', { ascending: true }),
  ]);

  return NextResponse.json({
    batch,
    events: events ?? [],
    transactions: transactions ?? [],
  });
}