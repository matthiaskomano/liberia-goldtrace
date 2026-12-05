'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Html5Qrcode } from 'html5-qrcode';
import {
  Camera,
  CameraOff,
  Search,
  AlertCircle,
  Loader2,
  ExternalLink,
  ShieldAlert,
} from 'lucide-react';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface LookupResult {
  batch: any;
  events: any[];
  transactions: any[];
}

export function QrScannerClient({ initialCode = '' }: { initialCode?: string }) {
  const [manualCode, setManualCode] = useState(initialCode);
  const [scanning, setScanning] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LookupResult | null>(null);

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const readerId = 'goldtrace-qr-reader';

  async function lookupBatch(code: string) {
    if (!code.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(
        `/api/batches/lookup?code=${encodeURIComponent(code.trim())}`
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Unable to retrieve batch record.');
      } else {
        setResult(data);
        setManualCode(data.batch.batch_code);
      }
    } catch {
      setError('Network error while looking up batch record.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialCode) {
      lookupBatch(initialCode);
    }
    return () => {
      if (scannerRef.current?.isScanning) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, [initialCode]);

  async function startCamera() {
    setError(null);
    try {
      const html5Qr = new Html5Qrcode(readerId);
      scannerRef.current = html5Qr;
      setScanning(true);

      await html5Qr.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        async (decodedText) => {
          await stopCamera();
          lookupBatch(decodedText);
        },
        () => {
          // Ignore per-frame decode misses
        }
      );
    } catch {
      setScanning(false);
      setError(
        'Camera access was denied or no camera was detected. Use manual Batch ID search below.'
      );
    }
  }

  async function stopCamera() {
    if (scannerRef.current?.isScanning) {
      await scannerRef.current.stop().catch(() => {});
    }
    setScanning(false);
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Camera Scanner */}
        <Card className="border-slate-200 bg-white shadow-xs">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Camera QR Scanner</CardTitle>
            <CardDescription className="text-xs">
              Point your device camera at a Liberia GoldTrace batch QR label.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div
              id={readerId}
              className="flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-500"
            >
              {!scanning && 'Camera preview is inactive'}
            </div>

            <div className="flex gap-2">
              {!scanning ? (
                <Button
                  type="button"
                  onClick={startCamera}
                  className="w-full bg-blue-700 text-white hover:bg-blue-800"
                >
                  <Camera className="mr-2 h-4 w-4" />
                  Start Camera Scanner
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  onClick={stopCamera}
                  className="w-full border-red-200 text-red-700 hover:bg-red-50"
                >
                  <CameraOff className="mr-2 h-4 w-4" />
                  Stop Camera
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Manual Batch ID Search */}
        <Card className="border-slate-200 bg-white shadow-xs">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Manual Batch Lookup</CardTitle>
            <CardDescription className="text-xs">
              Enter a Batch ID (e.g., GTB-2026-000001) or paste a batch QR URL.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                lookupBatch(manualCode);
              }}
              className="flex gap-2"
            >
              <Input
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                placeholder="GTB-2026-000001"
                className="font-mono"
              />
              <Button
                type="submit"
                disabled={loading}
                className="bg-blue-700 text-white hover:bg-blue-800"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
              </Button>
            </form>

            {error && (
              <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                <strong>Traceability Notice:</strong> A QR code retrieves the documented digital
                record. It does not independently prove physical gold authenticity, weight, or
                legal origin without institutional verification.
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Lookup Result */}
      {result && (
        <Card className="border-slate-200 bg-white shadow-xs">
          <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="font-mono text-lg font-bold text-slate-900">
                {result.batch.batch_code}
              </CardTitle>
              <CardDescription className="text-xs">
                Source Site: {result.batch.mining_sites?.name} (
                {result.batch.mining_sites?.county})
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={result.batch.status} />
              <Link href={`/batches/${result.batch.id}/traceability`}>
                <Button size="sm" variant="outline">
                  Full Traceability Timeline
                  <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="grid gap-4 rounded-lg bg-slate-50 p-4 text-xs sm:grid-cols-4">
              <div>
                <p className="text-slate-500">Reported Quantity</p>
                <p className="font-semibold text-slate-900">
                  {result.batch.reported_quantity} {result.batch.unit}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Remaining Quantity</p>
                <p className="font-semibold text-slate-900">
                  {result.batch.remaining_quantity} {result.batch.unit}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Origin Cooperative</p>
                <p className="font-medium text-slate-900">
                  {result.batch.cooperative?.name ?? '—'}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Current Custodian</p>
                <p className="font-medium text-slate-900">
                  {result.batch.custodian?.name ?? '—'}
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <Link
                href={`/batches/${result.batch.id}`}
                className="text-xs font-medium text-blue-700 hover:underline"
              >
                Open Full Batch Management Record &rarr;
              </Link>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}