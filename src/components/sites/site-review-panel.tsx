'use client';

import { useState } from 'react';
import { CheckCircle2, XCircle, Clock, Loader2 } from 'lucide-react';
import { reviewMiningSiteAction } from '@/app/actions/sites';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

interface Props {
  siteId: string;
  currentStatus: string;
}

export function SiteReviewPanel({ siteId, currentStatus }: Props) {
  const [comments, setComments] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleDecision(
    newStatus: 'under_review' | 'verified' | 'rejected' | 'suspended'
  ) {
    setLoading(true);
    setFeedback(null);

    const res = await reviewMiningSiteAction({
      siteId,
      previousStatus: currentStatus,
      newStatus,
      comments,
    });

    if (res?.error) {
      setFeedback(`Error: ${res.error}`);
    } else {
      setComments('');
      setFeedback(`Site status updated to ${newStatus.replace(/_/g, ' ')}.`);
    }
    setLoading(false);
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="reviewer_comments">Official Reviewer Comments</Label>
        <textarea
          id="reviewer_comments"
          rows={3}
          value={comments}
          onChange={(e) => setComments(e.target.value)}
          placeholder="Document inspection findings, license checks, or reasons for decision..."
          className="flex w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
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
          onClick={() => handleDecision('verified')}
          className="bg-emerald-600 text-white hover:bg-emerald-700"
        >
          {loading ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-1.5 h-4 w-4" />}
          Verify Site
        </Button>

        <Button
          type="button"
          variant="outline"
          disabled={loading}
          onClick={() => handleDecision('under_review')}
        >
          <Clock className="mr-1.5 h-4 w-4 text-blue-600" />
          Mark Under Review
        </Button>

        <Button
          type="button"
          variant="outline"
          disabled={loading}
          onClick={() => handleDecision('rejected')}
          className="border-red-200 text-red-700 hover:bg-red-50"
        >
          <XCircle className="mr-1.5 h-4 w-4" />
          Reject
        </Button>
      </div>
    </div>
  );
}