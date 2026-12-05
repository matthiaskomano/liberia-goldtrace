'use client';

import { useState } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';
import { createMiningSiteAction } from '@/app/actions/sites';
import { LIBERIA_COUNTIES } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface CooperativeOption {
  id: string;
  name: string;
}

export function SiteForm({ cooperatives }: { cooperatives: CooperativeOption[] }) {
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(formData: FormData) {
    setSubmitting(true);
    setError(null);
    const result = await createMiningSiteAction(formData);
    if (result?.error) {
      setError(result.error);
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

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="site_reference">Unique Site Reference *</Label>
          <Input
            id="site_reference"
            name="site_reference"
            required
            placeholder="e.g. MS-NIM-005"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="name">Mining Site Name *</Label>
          <Input
            id="name"
            name="name"
            required
            placeholder="e.g. Bahn Creek Alluvial Site"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="county">County *</Label>
          <select
            id="county"
            name="county"
            required
            className="flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 py-1 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="">Select county</option>
            {LIBERIA_COUNTIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="district">District *</Label>
          <Input id="district" name="district" required placeholder="e.g. Zoe-Geh" />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="community">Community</Label>
          <Input id="community" name="community" placeholder="e.g. Bahn Town" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="latitude">GPS Latitude *</Label>
          <Input
            id="latitude"
            name="latitude"
            type="number"
            step="any"
            required
            placeholder="e.g. 6.9500"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="longitude">GPS Longitude *</Label>
          <Input
            id="longitude"
            name="longitude"
            type="number"
            step="any"
            required
            placeholder="e.g. -8.8500"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="cooperative_id">Mining Cooperative *</Label>
          <select
            id="cooperative_id"
            name="cooperative_id"
            required
            className="flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 py-1 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="">Select cooperative</option>
            {cooperatives.map((coop) => (
              <option key={coop.id} value={coop.id}>
                {coop.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="status">Submission Mode</Label>
          <select
            id="status"
            name="status"
            defaultValue="pending_review"
            className="flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 py-1 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="pending_review">Submit for Official Review</option>
            <option value="draft">Save as Draft</option>
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="description">Site Description &amp; Notes</Label>
        <textarea
          id="description"
          name="description"
          rows={3}
          placeholder="Describe extraction method, access route, or supporting remarks..."
          className="flex w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
        />
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button
          type="submit"
          disabled={submitting}
          className="bg-blue-700 text-white hover:bg-blue-800"
        >
          {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Register Mining Site
        </Button>
      </div>
    </form>
  );
}