'use client';

import { useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw, Loader2 } from 'lucide-react';
import {
  decideTransactionAction,
  reverseTransactionAction,
} from '@/app/actions/transactions';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

interface Props {
  transactionId: string;
  status: string;
  canConfirm: boolean;
  canReverse: boolean;
}

export function TransactionActionPanel({
  transactionId,
  status,
  canConfirm,
  canReverse,
}: Props) {
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleDecision(decision: 'confirmed' | 'rejected') {
    setLoading(true);
    setFeedback(null);
    const res = await decideTransactionAction({
      transactionId,
      decision,
      comments: notes,
    });
    if (res?.error) {
      setFeedback(`Error: ${res.error}`);
    } else {
      setNotes('');
      setFeedback(
        decision === 'confirmed'
          ? 'Transaction confirmed. Batch quantity and custody updated.'
          : 'Transaction rejected.'
      );
    }
    setLoading(false);
  }

  async function handleReverse() {
    setLoading(true);
    setFeedback(null);
    const res = await reverseTransactionAction({
      transactionId,
      reason: notes,
    });
    if (res?.error) {
      setFeedback(`Error: ${res.error}`);
    } else {
      setNotes('');
      setFeedback('Transaction reversed and logged in revision history.');
    }
    setLoading(false);
  }

  if (status === 'pending_confirmation' && canConfirm) {
    return (
      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label htmlFor="tx_comments">Confirmation / Rejection Comments</Label>
          <textarea
            id="tx_comments"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Confirm receipt weight or explain rejection..."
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
            onClick={() => handleDecision('confirmed')}
            className="bg-emerald-600 text-white hover:bg-emerald-700"
          >
            {loading ? (
              <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle2 className="mr-1.5 h-4 w-4" />
            )}
            Confirm Receipt &amp; Complete
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={loading}
            onClick={() => handleDecision('rejected')}
            className="border-red-200 text-red-700 hover:bg-red-50"
          >
            <XCircle className="mr-1.5 h-4 w-4" />
            Reject Transaction
          </Button>
        </div>
      </div>
    );
  }

  if (status === 'completed' && canReverse) {
    return (
      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label htmlFor="reverse_reason">Controlled Reversal Reason *</Label>
          <textarea
            id="reverse_reason"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Provide mandatory audit reason for reversing this completed transaction..."
            className="flex w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
          />
        </div>
        {feedback && (
          <p className="rounded-md bg-slate-100 px-3 py-2 text-xs font-medium text-slate-800">
            {feedback}
          </p>
        )}
        <Button
          type="button"
          variant="outline"
          disabled={loading}
          onClick={handleReverse}
          className="border-amber-300 text-amber-800 hover:bg-amber-50"
        >
          {loading ? (
            <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
          ) : (
            <RotateCcw className="mr-1.5 h-4 w-4" />
          )}
          Reverse Completed Transaction
        </Button>
      </div>
    );
  }

  return (
    <p className="text-xs text-slate-500">
      No further workflow actions available for this transaction status.
    </p>
  );
}