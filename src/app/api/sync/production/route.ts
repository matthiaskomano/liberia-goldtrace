import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUserProfile } from '@/lib/auth';

const syncItemSchema = z.object({
  client_sync_id: z.string().uuid(),
  site_id: z.string().uuid(),
  production_date: z.string().min(1),
  reported_quantity: z.coerce.number().positive(),
  unit: z.enum(['grams', 'kilograms']),
  notes: z.string().optional(),
  created_at: z.string().datetime(),
});

export async function POST(request: Request) {
  const profile = await getCurrentUserProfile();
  if (
    !profile ||
    !['super_admin', 'cooperative_manager', 'miner_operator'].includes(profile.role)
  ) {
    return NextResponse.json(
      { error: 'Not authorized to synchronize production records.' },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const parsed = syncItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid offline record.' },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  // 1. Idempotency check: if already synced, return 200 without duplicating
  const { data: existing } = await supabase
    .from('production_records')
    .select('id')
    .eq('client_sync_id', parsed.data.client_sync_id)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ id: existing.id, deduplicated: true });
  }

  // 2. Verify mining site access and derive cooperative_id
  const { data: site, error: siteErr } = await supabase
    .from('mining_sites')
    .select('id, cooperative_id')
    .eq('id', parsed.data.site_id)
    .single();

  if (siteErr || !site) {
    return NextResponse.json(
      { error: 'Mining site not found or not accessible for this user.' },
      { status: 409 }
    );
  }

  // 3. Insert record preserving original offline timestamp
  const { data: inserted, error: insertErr } = await supabase
    .from('production_records')
    .insert({
      site_id: site.id,
      cooperative_id: site.cooperative_id,
      production_date: parsed.data.production_date,
      reported_quantity: parsed.data.reported_quantity,
      unit: parsed.data.unit,
      recorded_by: profile.id,
      notes: parsed.data.notes || null,
      client_sync_id: parsed.data.client_sync_id,
      is_offline_submission: true,
      created_at: parsed.data.created_at,
    })
    .select('id')
    .single();

  if (insertErr) {
    return NextResponse.json({ error: insertErr.message }, { status: 500 });
  }

  await supabase.from('audit_logs').insert({
    user_id: profile.id,
    action: 'OFFLINE_PRODUCTION_SYNCED',
    record_type: 'production_record',
    record_id: inserted.id,
    new_values: {
      client_sync_id: parsed.data.client_sync_id,
      reported_quantity: parsed.data.reported_quantity,
      unit: parsed.data.unit,
      original_created_at: parsed.data.created_at,
    },
  });

  return NextResponse.json({ id: inserted.id, synced: true });
}