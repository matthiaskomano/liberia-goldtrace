'use client';

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts';

const STATUS_COLORS: Record<string, string> = {
  verified: '#16A34A',
  pending_verification: '#EAB308',
  under_review: '#2563EB',
  rejected: '#EF4444',
  transferred: '#0EA5E9',
  sold: '#059669',
  created: '#64748B',
  closed: '#94A3B8',
};

const STATUS_LABELS: Record<string, string> = {
  verified: 'Verified',
  pending_verification: 'Pending',
  under_review: 'Under Review',
  rejected: 'Rejected',
  transferred: 'Transferred',
  sold: 'Sold',
  created: 'Created',
  closed: 'Closed',
};

interface BatchDistributionItem {
  status: string;
  rawStatus: string;
  count: number;
  percentage?: number;
}

interface Props {
  data: BatchDistributionItem[];
}

export function BatchDistributionChart({ data }: Props) {
  const totalBatches = data.reduce((sum, item) => sum + item.count, 0);

  if (data.length === 0 || totalBatches === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-slate-500">
        No gold batches recorded yet.
      </div>
    );
  }

  const normalized = data.map((item) => ({
    ...item,
    displayLabel:
      STATUS_LABELS[item.rawStatus] ??
      item.status.replace(/\b\w/g, (c) => c.toUpperCase()),
    color: STATUS_COLORS[item.rawStatus] ?? '#64748B',
    pct:
      item.percentage ??
      Math.round((item.count / totalBatches) * 100),
  }));

  return (
    <div className="space-y-3">
      {/* Donut Chart with Centered Total */}
      <div className="relative h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={normalized}
              dataKey="count"
              nameKey="displayLabel"
              cx="50%"
              cy="50%"
              innerRadius={52}
              outerRadius={74}
              paddingAngle={2}
              stroke="none"
            >
              {normalized.map((entry) => (
                <Cell key={entry.rawStatus} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                borderRadius: '8px',
                borderColor: '#E2E8F0',
                fontSize: '12px',
              }}
              formatter={(value, name) => [
                `${Number(value ?? 0)} batches`,
                String(name ?? ''),
              ]}
            />
          </PieChart>
        </ResponsiveContainer>

        {/* Center Overlay */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-xl font-bold leading-none text-[#0B1E36]">
            {totalBatches}
          </span>
          <span className="mt-1 text-[10.5px] font-medium text-slate-500">
            Total Batches
          </span>
        </div>
      </div>

      {/* Breakdown List */}
      <ul className="space-y-2 pt-1">
        {normalized.map((entry) => (
          <li
            key={entry.rawStatus}
            className="flex items-center justify-between text-xs"
          >
            <span className="flex items-center gap-2 text-slate-700">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span className="font-medium">{entry.displayLabel}</span>
            </span>
            <span className="font-semibold text-slate-900">
              {entry.count}{' '}
              <span className="font-normal text-slate-500">({entry.pct}%)</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}