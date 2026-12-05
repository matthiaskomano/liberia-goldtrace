'use client';

import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, WifiOff, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { getQueuedProductions, type OfflineProductionItem } from '@/lib/offline/db';
import { syncOfflineQueue } from '@/lib/offline/sync-engine';
import { Button } from '@/components/ui/button';

export function SyncStatusBar() {
  const [isOnline, setIsOnline] = useState(true);
  const [queue, setQueue] = useState<OfflineProductionItem[]>([]);
  const [syncing, setSyncing] = useState(false);
  const [lastMsg, setLastMsg] = useState<string | null>(null);

  const refreshQueue = useCallback(async () => {
    try {
      const items = await getQueuedProductions();
      setQueue(items);
    } catch {
      // IndexedDB unavailable in restricted browser context
    }
  }, []);

  const handleSync = useCallback(async () => {
    setSyncing(true);
    setLastMsg(null);
    const result = await syncOfflineQueue();
    await refreshQueue();
    if (result.synced > 0) {
      setLastMsg(`Synced ${result.synced} offline record(s) to server.`);
    } else if (result.failed > 0) {
      setLastMsg(`${result.failed} record(s) failed to sync. Check connection or permissions.`);
    }
    setSyncing(false);
  }, [refreshQueue]);

  useEffect(() => {
    setIsOnline(navigator.onLine);
    refreshQueue();

    const onOnline = () => {
      setIsOnline(true);
      handleSync();
    };
    const onOffline = () => setIsOnline(false);
    const onQueueUpdated = () => refreshQueue();

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('goldtrace-queue-updated', onQueueUpdated);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('goldtrace-queue-updated', onQueueUpdated);
    };
  }, [handleSync, refreshQueue]);

  if (isOnline && queue.length === 0 && !lastMsg) {
    return null;
  }

  const failedCount = queue.filter((q) => q.sync_status === 'failed').length;

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
      <div className="flex items-center gap-2">
        {!isOnline ? (
          <WifiOff className="h-4 w-4 shrink-0 text-amber-700" />
        ) : failedCount > 0 ? (
          <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" />
        ) : (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
        )}

        <div>
          {!isOnline && (
            <span className="font-semibold">
              Offline Mode Active — Approved forms will save locally as Pending Sync.{' '}
            </span>
          )}
          {queue.length > 0 && (
            <span>
              <strong>{queue.length}</strong> record(s) queued locally
              {failedCount > 0 ? ` (${failedCount} failed)` : ''}.
            </span>
          )}
          {lastMsg && <span className="ml-1 font-medium">{lastMsg}</span>}
        </div>
      </div>

      {isOnline && queue.length > 0 && (
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={syncing}
          onClick={handleSync}
          className="h-7 border-amber-300 bg-white text-xs text-amber-900 hover:bg-amber-100"
        >
          <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
          {syncing ? 'Syncing...' : 'Sync Now'}
        </Button>
      )}
    </div>
  );
}