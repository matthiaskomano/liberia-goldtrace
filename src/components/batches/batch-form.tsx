'use client';

import { useState } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';
import { createGoldBatchAction } from '@/app/actions/batches';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface ProductionOption {
  id: string;
  production_date: string;
  reported_quantity: number;
  unit: 'grams' | 'kilograms';
  site_name: string;
  site_reference: string;
}

export function BatchForm({ records }: { records: ProductionOption[] }) {
  const [clientSyncId] = useState(() => crypto.randomUUID());
  const [selectedId, setSelectedId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState<'grams' | 'kilograms'>('grams');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function handleRecordChange(id: string) {
    setSelectedId(id);
    const match = records.find((r) => r.id === id);
    if (match) {
      setQuantity(String(match.reported_quantity));
      setUnit(match.unit);
    }
  }

  async function handleSubmit(formData: FormData) {
    setSubmitting(true);
    setError(null);
    const res = await createGoldBatchAction(formData);
    if (res?.error) {
      setError(res.error);
      setSubmitting(false);
    }
  }

  return (
    <form action={handleSubmit} className="space-y-5">
      <input type="hidden" name="client_sync_id" value={clientSyncId} />

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="production_record_id">Source Production Record *</Label>
        <select
          id="production_record_id"
          name="production_record_id"
          required
          value={selectedId}
          onChange={(e) => handleRecordChange(e.target.value)}
          className="flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          <option value="">Select production record</option>
          {records.map((r) => (
            <option key={r.id} value={r.id}>
              {r.production_date} — {r.site_reference} ({r.site_name}) — {r.reported_quantity}{' '}
              {r.unit}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="reported_quantity">Batch Quantity *</Label>
          <Input
            id="reported_quantity"
            name="reported_quantity"
            type="number"
            step="0.01"
            min="0.01"
            required
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="e.g. 250.00"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="unit">Unit *</Label>
          <select
            id="unit"
            name="unit"
            value={unit}
            onChange={(e) => setUnit(e.target.value as 'grams' | 'kilograms')}
            className="flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="grams">Grams (g)</option>
            <option value="kilograms">Kilograms (kg)</option>
          </select>
        </div>
      </div>

      <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
        A unique, non-reusable batch ID (e.g., <strong>GTB-2026-000004</strong>) and QR code will be
        automatically generated upon submission.
      </div>

      <div className="flex justify-end pt-2">
        <Button
          type="submit"
          disabled={submitting}
          className="bg-blue-700 text-white hover:bg-blue-800"
        >
          {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Generate Gold Batch &amp; QR Code
        </Button>
      </div>
    </form>
  );
}