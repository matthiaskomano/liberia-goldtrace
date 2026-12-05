import { openDB, type DBSchema } from 'idb';

export interface OfflineProductionItem {
  client_sync_id: string;
  site_id: string;
  site_label: string;
  production_date: string;
  reported_quantity: number;
  unit: 'grams' | 'kilograms';
  notes?: string;
  created_at: string;
  sync_status: 'pending' | 'failed';
  last_error?: string;
}

interface GoldTraceDB extends DBSchema {
  production_queue: {
    key: string;
    value: OfflineProductionItem;
    indexes: { 'by-status': string };
  };
}

const DB_NAME = 'liberia-goldtrace-offline';
const DB_VERSION = 1;

export async function getOfflineDb() {
  return openDB<GoldTraceDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('production_queue')) {
        const store = db.createObjectStore('production_queue', {
          keyPath: 'client_sync_id',
        });
        store.createIndex('by-status', 'sync_status');
      }
    },
  });
}

export async function queueOfflineProduction(
  item: Omit<OfflineProductionItem, 'sync_status'>
) {
  const db = await getOfflineDb();
  await db.put('production_queue', {
    ...item,
    sync_status: 'pending',
  });
}

export async function getQueuedProductions(): Promise<OfflineProductionItem[]> {
  const db = await getOfflineDb();
  return db.getAll('production_queue');
}

export async function removeQueuedProduction(clientSyncId: string) {
  const db = await getOfflineDb();
  await db.delete('production_queue', clientSyncId);
}

export async function markQueuedProductionFailed(
  clientSyncId: string,
  errorMessage: string
) {
  const db = await getOfflineDb();
  const existing = await db.get('production_queue', clientSyncId);
  if (existing) {
    await db.put('production_queue', {
      ...existing,
      sync_status: 'failed',
      last_error: errorMessage,
    });
  }
}