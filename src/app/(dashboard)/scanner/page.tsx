import { QrScannerClient } from '@/components/scanner/qr-scanner-client';

export default async function QrScannerPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          QR Code Scanner &amp; Batch Lookup
        </h1>
        <p className="text-sm text-slate-500">
          Scan a gold batch QR label or enter a Batch ID to inspect its documented history.
        </p>
      </div>
      <QrScannerClient initialCode={params.code ?? ''} />
    </div>
  );
}