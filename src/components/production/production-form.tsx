'use client';

import { useState } from 'react';
import { Loader2, AlertCircle, WifiOff } from 'lucide-react';
import { createProductionRecordAction } from '@/app/actions/production';
import { queueOfflineProduction } from '@/lib/offline/db';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface SiteOption {
  id: string;
  name: string;
  site_reference: string;
  county: string;
}

export function ProductionForm({ sites }: { sites: SiteOption[] }) {
  const [error, setError] = useState<string | null>(null);
  const [offlineSaved, setOfflineSaved] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const today = new Date().toISOString().split('T')[0];

  async function handleSubmit(formData: FormData) {
    setSubmitting(true);
    setError(null);
    setOfflineSaved(null);

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      const siteId = String(formData.get('site_id') ?? '');
      const site = sites.find((s) => s.id === siteId);

      await queueOfflineProduction({
        client_sync_id: crypto.randomUUID(),
        site_id: siteId,
        site_label: site ? `${site.site_reference} — ${site.name}` : siteId,
        production_date: String(formData.get('production_date') ?? today),
        reported_quantity: Number(formData.get('reported_quantity') ?? 0),
        unit: (formData.get('unit') as 'grams' | 'kilograms') || 'grams',
        notes: String(formData.get('notes') ?? '') || undefined,
        created_at: new Date().toISOString(),
      });

      window.dispatchEvent(new Event('goldtrace-queue-updated'));
      setOfflineSaved(
        'Saved locally in IndexedDB (Pending Synchronization). It will sync automatically when internet access returns.'
      );
      setSubmitting(false);
      return;
    }

    const res = await createProductionRecordAction(formData);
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

      {offlineSaved && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
          <WifiOff className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{offlineSaved}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="site_id">Mining Site *</Label>
        <select
          id="site_id"
          name="site_id"
          required
          className="flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          <option value="">Select registered mining site</option>
          {sites.map((site) => (
            <option key={site.id} value={site.id}>
              {site.site_reference} — {site.name} ({site.county})
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="production_date">Production Date *</Label>
          <Input
            id="production_date"
            name="production_date"
            type="date"
            defaultValue={today}
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reported_quantity">Reported Quantity *</Label>
          <Input
            id="reported_quantity"
            name="reported_quantity"
            type="number"
            step="0.01"
            min="0.01"
            required
            placeholder="e.g. 250.50"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="unit">Unit *</Label>
          <select
            id="unit"
            name="unit"
            defaultValue="grams"
            className="flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="grams">Grams (g)</option>
            <option value="kilograms">Kilograms (kg)</option>
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="notes">Field Notes / Supporting Remarks</Label>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          placeholder="e.g. Alluvial sluice recovery, shift supervisor, weighing method..."
          className="flex w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
        />
      </div>

      <div className="flex justify-end pt-2">
        <Button
          type="submit"
          disabled={submitting}
          className="bg-blue-700 text-white hover:bg-blue-800"
        >
          {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Submit Production Record
        </Button>
      </div>
    </form>
  );
}