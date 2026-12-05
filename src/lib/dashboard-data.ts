import { createClient } from '@/lib/supabase/server';

const ESTIMATED_GOLD_PRICE_PER_GRAM_USD = 85;

export async function getDashboardData() {
  const supabase = await createClient();
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const [
    sitesRes,
    sitesWeekRes,
    prodRes,
    prodWeekRes,
    batchesRes,
    batchesWeekRes,
    txRes,
    txWeekRes,
    eventsRes,
  ] = await Promise.all([
    supabase
      .from('mining_sites')
      .select(
        'id, site_reference, name, county, latitude, longitude, status, created_at, organizations(name)'
      )
      .order('created_at', { ascending: false }),
    supabase
      .from('mining_sites')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', sevenDaysAgo),
    supabase
      .from('production_records')
      .select('id, production_date, reported_quantity, unit, created_at')
      .order('production_date', { ascending: true }),
    supabase
      .from('production_records')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', sevenDaysAgo),
    supabase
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
        mining_sites(name, county),
        custodian:organizations!gold_batches_current_custodian_org_id_fkey(name)
      `
      )
      .order('created_at', { ascending: false }),
    supabase
      .from('gold_batches')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', sevenDaysAgo),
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
        gold_batches(batch_code),
        seller:organizations!transactions_seller_org_id_fkey(name),
        buyer:organizations!transactions_buyer_org_id_fkey(name)
      `
      )
      .order('tx_date', { ascending: false }),
    supabase
      .from('transactions')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', sevenDaysAgo),
    supabase
      .from('batch_events')
      .select(
        'id, event_type, description, quantity, reference_number, created_at, gold_batches(batch_code)'
      )
      .order('created_at', { ascending: false })
      .limit(6),
  ]);

  const sites = sitesRes.data ?? [];
  const production = prodRes.data ?? [];
  const batches = batchesRes.data ?? [];
  const transactions = txRes.data ?? [];
  const recentEvents = eventsRes.data ?? [];

  // Aggregate production trend by Month (normalized to grams, kg, and estimated USD value)
  const monthlyMap = new Map<string, number>();
  for (const rec of production) {
    const date = new Date(rec.production_date);
    const label = date.toLocaleString('en-US', { month: 'short', year: '2-digit' });
    const grams =
      rec.unit === 'kilograms'
        ? Number(rec.reported_quantity) * 1000
        : Number(rec.reported_quantity);
    monthlyMap.set(label, (monthlyMap.get(label) ?? 0) + grams);
  }

  const productionTrend = Array.from(monthlyMap.entries())
    .slice(-6)
    .map(([month, grams]) => {
      const roundedGrams = Math.round(grams * 100) / 100;
      const kg = Math.round((roundedGrams / 1000) * 100) / 100;
      const estimatedUsd = Math.round(roundedGrams * ESTIMATED_GOLD_PRICE_PER_GRAM_USD);
      return {
        month,
        grams: roundedGrams,
        kg,
        estimatedUsd,
      };
    });

  // Aggregate batch distribution by status with percentages
  const statusCounts = new Map<string, number>();
  for (const b of batches) {
    statusCounts.set(b.status, (statusCounts.get(b.status) ?? 0) + 1);
  }

  const totalBatches = batches.length;
  const batchDistribution = Array.from(statusCounts.entries()).map(([status, count]) => ({
    status: status.replace(/_/g, ' '),
    rawStatus: status,
    count,
    percentage: totalBatches > 0 ? Math.round((count / totalBatches) * 100) : 0,
  }));

  return {
    kpis: {
      totalSites: sites.length,
      sitesThisWeek: sitesWeekRes.count ?? 0,
      totalProductionRecords: production.length,
      productionThisWeek: prodWeekRes.count ?? 0,
      totalBatches,
      batchesThisWeek: batchesWeekRes.count ?? 0,
      totalTransactions: transactions.length,
      transactionsThisWeek: txWeekRes.count ?? 0,
    },
    mapSites: sites.filter((s) => s.latitude !== null && s.longitude !== null),
    productionTrend,
    batchDistribution,
    recentBatches: batches.slice(0, 5),
    recentTransactions: transactions.slice(0, 5),
    recentEvents,
  };
}