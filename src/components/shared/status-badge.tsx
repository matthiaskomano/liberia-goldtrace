import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

type StatusVariant = 'verified' | 'pending' | 'review' | 'rejected' | 'neutral';

const STATUS_MAP: Record<string, { label: string; variant: StatusVariant }> = {
  verified: { label: 'Verified', variant: 'verified' },
  completed: { label: 'Completed', variant: 'verified' },
  sold: { label: 'Sold', variant: 'verified' },
  transferred: { label: 'Transferred', variant: 'verified' },

  submitted: { label: 'Submitted', variant: 'pending' },
  pending_review: { label: 'Pending Review', variant: 'pending' },
  pending_verification: { label: 'Pending Verification', variant: 'pending' },
  pending_confirmation: { label: 'Pending Confirmation', variant: 'pending' },

  under_review: { label: 'Under Review', variant: 'review' },
  created: { label: 'Created', variant: 'review' },

  rejected: { label: 'Rejected', variant: 'rejected' },
  suspended: { label: 'Suspended', variant: 'rejected' },
  cancelled: { label: 'Cancelled', variant: 'rejected' },

  draft: { label: 'Draft', variant: 'neutral' },
  closed: { label: 'Closed', variant: 'neutral' },
};

const VARIANT_CLASSES: Record<StatusVariant, string> = {
  verified: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-50',
  pending: 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-50',
  review: 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-50',
  rejected: 'bg-red-50 text-red-700 border-red-200 hover:bg-red-50',
  neutral: 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-100',
};

export function StatusBadge({ status }: { status: string }) {
  const config = STATUS_MAP[status.toLowerCase()] ?? {
    label: status.replace(/_/g, ' '),
    variant: 'neutral' as StatusVariant,
  };

  return (
    <Badge
      variant="outline"
      className={cn('font-medium capitalize', VARIANT_CLASSES[config.variant])}
    >
      {config.label}
    </Badge>
  );
}