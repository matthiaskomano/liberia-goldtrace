'use client';

import { useState } from 'react';
import { CheckCircle2, Clock, XCircle, Loader2 } from 'lucide-react';
import { updateBatchStatusAction } from '@/app/actions/batches';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

interface Props {
  batchId: string;
  batchCode: string;
  currentStatus: string;
}

export function BatchStatusPanel({ batchId, batchCode, currentStatus }: Props) {
  const [comments, setComments] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleAction(newStatus: 'verified' | 'under_review' | 'rejected') {
    setLoading(true);
    setFeedback(null);
    const res = await updateBatchStatusAction({
      batchId,
      batchCode,
      previousStatus: currentStatus,
      newStatus,
      comments,
    });
    if (res?.error) {
      setFeedback(`Error: ${res.error}`);
    } else {
      setComments('');
      setFeedback(`Batch status updated to ${newStatus.replace(/_/g, ' ')}.`);
    }
    setLoading(false);
  }

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="batch_review_notes">Official Verification Notes</Label>
        <textarea
          id="batch_review_notes"
          rows={2}
          value={comments}
          onChange={(e) => setComments(e.target.value)}
          placeholder="Record inspection or verification remarks..."
          className="flex w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
        />
      </div>

      {feedback && (
        <p className="rounded-md bg-slate-100 px-3 py-2 text-xs font-medium text-slate-800">
          {feedback}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          disabled={loading}
          onClick={() => handleAction('verified')}
          className="bg-emerald-600 text-white hover:bg-emerald-700"
        >
          {loading ? (
            <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
          ) : (
            <CheckCircle2 className="mr-1.5 h-4 w-4" />
          )}
          Verify Batch
        </Button>

        <Button
          type="button"
          variant="outline"
          disabled={loading}
          onClick={() => handleAction('under_review')}
        >
          <Clock className="mr-1.5 h-4 w-4 text-blue-600" />
          Flag Under Review
        </Button>

        <Button
          type="button"
          variant="outline"
          disabled={loading}
          onClick={() => handleAction('rejected')}
          className="border-red-200 text-red-700 hover:bg-red-50"
        >
          <XCircle className="mr-1.5 h-4 w-4" />
          Reject
        </Button>
      </div>
    </div>
  );
}