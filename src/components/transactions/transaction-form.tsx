'use client';

import { useState } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';
import { createTransactionAction } from '@/app/actions/transactions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface BatchOption {
  id: string;
  batch_code: string;
  remaining_quantity: number;
  unit: 'grams' | 'kilograms';
  custodian_name: string;
}

interface OrgOption {
  id: string;
  name: string;
  org_type: string;
}

export function TransactionForm({
  batches,
  organizations,
}: {
  batches: BatchOption[];
  organizations: OrgOption[];
}) {
  const [selectedBatchId, setSelectedBatchId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState<'grams' | 'kilograms'>('grams');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function handleBatchSelect(id: string) {
    setSelectedBatchId(id);
    const match = batches.find((b) => b.id === id);
    if (match) {
      setQuantity(String(match.remaining_quantity));
      setUnit(match.unit);
    }
  }

  async function handleSubmit(formData: FormData) {
    setSubmitting(true);
    setError(null);
    const res = await createTransactionAction(formData);
    if (res?.error) {
      setError(res.error);
      setSubmitting(false);
    }
  }

  return (
    <form action={handleSubmit} className="space-y-5">
      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="batch_id">Gold Batch *</Label>
        <select
          id="batch_id"
          name="batch_id"
          required
          value={selectedBatchId}
          onChange={(e) => handleBatchSelect(e.target.value)}
          className="flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
        >
          <option value="">Select available gold batch</option>
          {batches.map((b) => (
            <option key={b.id} value={b.id}>
              {b.batch_code} — Available: {b.remaining_quantity} {b.unit} (Custodian:{' '}
              {b.custodian_name})
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="tx_type">Transaction Type *</Label>
          <select
            id="tx_type"
            name="tx_type"
            defaultValue="sale"
            className="flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="sale">Sale</option>
            <option value="purchase">Purchase</option>
            <option value="transfer">Custody Transfer</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="buyer_org_id">Buyer / Receiving Organization *</Label>
          <select
            id="buyer_org_id"
            name="buyer_org_id"
            required
            className="flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="">Select receiving organization</option>
            {organizations.map((org) => (
              <option key={org.id} value={org.id}>
                {org.name} ({org.org_type})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="quantity">Quantity Transferred *</Label>
          <Input
            id="quantity"
            name="quantity"
            type="number"
            step="0.01"
            min="0.01"
            required
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="unit">Unit *</Label>
          <select
            id="unit"
            name="unit"
            value={unit}
            onChange={(e) => setUnit(e.target.value as 'grams' | 'kilograms')}
            className="flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="grams">Grams (g)</option>
            <option value="kilograms">Kilograms (kg)</option>
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="notes">Transaction Notes</Label>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          placeholder="Receipt reference, weighing location, or handover remarks..."
          className="flex w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
        />
      </div>

      <div className="flex justify-end pt-2">
        <Button
          type="submit"
          disabled={submitting}
          className="bg-blue-700 text-white hover:bg-blue-800"
        >
          {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Submit Transaction for Confirmation
        </Button>
      </div>
    </form>
  );
}