import {
  getQueuedProductions,
  markQueuedProductionFailed,
  removeQueuedProduction,
} from './db';

export interface SyncSummary {
  synced: number;
  failed: number;
  remaining: number;
}

export async function syncOfflineQueue(): Promise<SyncSummary> {
  if (typeof navigator === 'undefined' || !navigator.onLine) {
    const items = await getQueuedProductions();
    return { synced: 0, failed: 0, remaining: items.length };
  }

  const items = await getQueuedProductions();
  let synced = 0;
  let failed = 0;

  for (const item of items) {
    try {
      const res = await fetch('/api/sync/production', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_sync_id: item.client_sync_id,
          site_id: item.site_id,
          production_date: item.production_date,
          reported_quantity: item.reported_quantity,
          unit: item.unit,
          notes: item.notes,
          created_at: item.created_at,
        }),
      });

      if (res.ok) {
        await removeQueuedProduction(item.client_sync_id);
        synced += 1;
      } else {
        const data = await res.json().catch(() => ({}));
        await markQueuedProductionFailed(
          item.client_sync_id,
          data.error ?? `Sync failed (HTTP ${res.status})`
        );
        failed += 1;
      }
    } catch {
      await markQueuedProductionFailed(
        item.client_sync_id,
        'Network interrupted during synchronization.'
      );
      failed += 1;
    }
  }

  const after = await getQueuedProductions();
  return { synced, failed, remaining: after.length };
}