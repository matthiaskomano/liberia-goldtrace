'use client';

import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

interface ProductionPoint {
  month: string;
  grams: number;
  kg?: number;
  estimatedUsd?: number;
}

interface Props {
  data: ProductionPoint[];
}

function formatUsdAxis(value: number) {
  if (value === 0) return '0';
  if (value >= 1000) return `${Math.round(value / 1000)}K`;
  return String(value);
}

export function ProductionTrendChart({ data }: Props) {
  if (data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-slate-500">
        No production records available yet.
      </div>
    );
  }

  const chartData = data.map((d) => ({
    month: d.month,
    kg: d.kg ?? Math.round((d.grams / 1000) * 100) / 100,
    estimatedUsd: d.estimatedUsd ?? Math.round(d.grams * 85),
  }));

  return (
    <div className="space-y-3">
      {/* Custom Top Legend */}
      <div className="flex items-center gap-4 text-[11px] font-medium text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#EAB308]" />
          Quantity (kg)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" />
          Value (USD)
        </span>
      </div>

      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{ top: 8, right: 4, left: -16, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#E2E8F0"
            />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: '#64748B' }}
            />
            <YAxis
              yAxisId="left"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: '#64748B' }}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              axisLine={false}
              tickLine={false}
              tickFormatter={formatUsdAxis}
              tick={{ fontSize: 11, fill: '#64748B' }}
            />
            <Tooltip
              contentStyle={{
                borderRadius: '8px',
                borderColor: '#E2E8F0',
                fontSize: '12px',
              }}
              formatter={(value, name) => {
                const num = Number(value ?? 0);
                if (name === 'estimatedUsd') {
                  return [`$${num.toLocaleString()}`, 'Est. Value (USD)'];
                }
                return [`${num.toLocaleString()} kg`, 'Quantity (kg)'];
              }}
            />
            <Bar
              yAxisId="left"
              dataKey="kg"
              fill="#E5A93B"
              radius={[4, 4, 0, 0]}
              barSize={20}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="estimatedUsd"
              stroke="#2563EB"
              strokeWidth={2.5}
              dot={{ r: 3, fill: '#2563EB', strokeWidth: 0 }}
              activeDot={{ r: 5 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}