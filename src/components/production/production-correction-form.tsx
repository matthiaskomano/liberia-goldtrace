'use client';

import { useState } from 'react';
import { Loader2, History } from 'lucide-react';
import { correctProductionRecordAction } from '@/app/actions/production';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Props {
  recordId: string;
  currentQuantity: number;
  currentUnit: 'grams' | 'kilograms';
}

export function ProductionCorrectionForm({
  recordId,
  currentQuantity,
  currentUnit,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setMessage(null);
    const res = await correctProductionRecordAction(formData);
    if (res?.error) {
      setMessage(`Error: ${res.error}`);
    } else {
      setMessage('Correction saved and logged in revision history.');
    }
    setLoading(false);
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      <input type="hidden" name="record_id" value={recordId} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="new_quantity">Corrected Quantity *</Label>
          <Input
            id="new_quantity"
            name="new_quantity"
            type="number"
            step="0.01"
            min="0.01"
            defaultValue={currentQuantity}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="new_unit">Unit *</Label>
          <select
            id="new_unit"
            name="new_unit"
            defaultValue={currentUnit}
            className="flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="grams">Grams (g)</option>
            <option value="kilograms">Kilograms (kg)</option>
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="reason">Reason for Correction *</Label>
        <textarea
          id="reason"
          name="reason"
          rows={2}
          required
          minLength={5}
          placeholder="Explain why the reported quantity is being corrected (required for audit trail)..."
          className="flex w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
        />
      </div>

      {message && (
        <p className="rounded-md bg-slate-100 px-3 py-2 text-xs font-medium text-slate-800">
          {message}
        </p>
      )}

      <Button
        type="submit"
        disabled={loading}
        className="bg-amber-600 text-white hover:bg-amber-700"
      >
        {loading ? (
          <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
        ) : (
          <History className="mr-1.5 h-4 w-4" />
        )}
        Log Controlled Correction
      </Button>
    </form>
  );
}