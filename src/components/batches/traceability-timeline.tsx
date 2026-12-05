import {
  MapPin,
  Pickaxe,
  Package,
  ShieldCheck,
  ArrowLeftRight,
  Clock,
} from 'lucide-react';
import { StatusBadge } from '@/components/shared/status-badge';

export interface TimelineEntry {
  id: string;
  timestamp: string;
  title: string;
  description: string;
  actor?: string;
  organization?: string;
  quantity?: string;
  reference?: string;
  status?: string;
  category: 'site' | 'production' | 'batch' | 'verification' | 'transaction';
}

const CATEGORY_STYLES: Record<
  TimelineEntry['category'],
  { icon: React.ComponentType<{ className?: string }>; bg: string; text: string }
> = {
  site: { icon: MapPin, bg: 'bg-blue-50 border-blue-200', text: 'text-blue-700' },
  production: { icon: Pickaxe, bg: 'bg-amber-50 border-amber-200', text: 'text-amber-700' },
  batch: { icon: Package, bg: 'bg-yellow-50 border-yellow-200', text: 'text-yellow-700' },
  verification: {
    icon: ShieldCheck,
    bg: 'bg-emerald-50 border-emerald-200',
    text: 'text-emerald-700',
  },
  transaction: {
    icon: ArrowLeftRight,
    bg: 'bg-indigo-50 border-indigo-200',
    text: 'text-indigo-700',
  },
};

export function TraceabilityTimeline({ entries }: { entries: TimelineEntry[] }) {
  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-center text-sm text-slate-500">
        <Clock className="mb-2 h-6 w-6 text-slate-400" />
        No documented traceability events available for this batch.
      </div>
    );
  }

  return (
    <ol className="relative space-y-6 border-l-2 border-slate-200 pl-6">
      {entries.map((entry) => {
        const style = CATEGORY_STYLES[entry.category];
        const Icon = style.icon;

        return (
          <li key={entry.id} className="relative">
            <span
              className={`absolute -left-[37px] top-0.5 flex h-7 w-7 items-center justify-center rounded-full border ${style.bg} ${style.text} ring-4 ring-white`}
            >
              <Icon className="h-3.5 w-3.5" />
            </span>

            <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-xs">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">{entry.title}</h4>
                  <p className="text-xs text-slate-500">
                    {new Date(entry.timestamp).toLocaleString()}
                  </p>
                </div>
                {entry.status && <StatusBadge status={entry.status} />}
              </div>

              <p className="mt-2 text-xs leading-relaxed text-slate-700">
                {entry.description}
              </p>

              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
                {entry.organization && (
                  <span>
                    Org: <strong className="text-slate-700">{entry.organization}</strong>
                  </span>
                )}
                {entry.actor && (
                  <span>
                    User: <strong className="text-slate-700">{entry.actor}</strong>
                  </span>
                )}
                {entry.quantity && (
                  <span>
                    Qty: <strong className="text-slate-700">{entry.quantity}</strong>
                  </span>
                )}
                {entry.reference && (
                  <span className="font-mono">
                    Ref: <strong className="text-slate-700">{entry.reference}</strong>
                  </span>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}