'use client';

import { useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Printer, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Props {
  batchCode: string;
  siteName: string;
  quantityLabel: string;
  createdAt: string;
}

export function BatchQrCard({
  batchCode,
  siteName,
  quantityLabel,
  createdAt,
}: Props) {
  const svgContainerRef = useRef<HTMLDivElement>(null);
  const lookupValue = `${
    typeof window !== 'undefined' ? window.location.origin : ''
  }/scanner?code=${encodeURIComponent(batchCode)}`;

  function handleDownloadSvg() {
    const svg = svgContainerRef.current?.querySelector('svg');
    if (!svg) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${batchCode}-qr.svg`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function handlePrintLabel() {
    window.print();
  }

  return (
    <div className="flex flex-col items-center space-y-4 rounded-xl border border-slate-200 bg-white p-5 text-center">
      <div ref={svgContainerRef} className="rounded-lg border border-slate-200 bg-white p-4">
        <QRCodeSVG value={lookupValue} size={180} level="M" includeMargin />
      </div>

      <div className="space-y-0.5">
        <p className="font-mono text-base font-bold text-slate-900">{batchCode}</p>
        <p className="text-xs text-slate-600">{siteName}</p>
        <p className="text-xs font-medium text-slate-800">
          {quantityLabel} &bull; {new Date(createdAt).toLocaleDateString()}
        </p>
      </div>

      <div className="flex w-full gap-2 print:hidden">
        <Button type="button" variant="outline" className="flex-1" onClick={handleDownloadSvg}>
          <Download className="mr-1.5 h-4 w-4" />
          Download QR
        </Button>
        <Button type="button" variant="outline" className="flex-1" onClick={handlePrintLabel}>
          <Printer className="mr-1.5 h-4 w-4" />
          Print Label
        </Button>
      </div>

      <p className="text-[11px] leading-relaxed text-slate-500">
        This QR code links to the digital traceability record. It does not independently prove
        physical gold authenticity or legal origin without institutional verification.
      </p>
    </div>
  );
}