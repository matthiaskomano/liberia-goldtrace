import Link from 'next/link';
import { LucideIcon, ArrowUpRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface KpiCardProps {
  title: string;
  value: string | number;
  changeLabel: string;
  href: string;
  icon: LucideIcon;
  accentClass?: string;
}

export function KpiCard({
  title,
  value,
  changeLabel,
  href,
  icon: Icon,
  accentClass = 'bg-blue-50 text-blue-700',
}: KpiCardProps) {
  return (
    <Link href={href} className="group block">
      <Card className="border-slate-200 bg-white shadow-xs transition-all hover:border-slate-300 hover:shadow-sm">
        <CardContent className="p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">{title}</p>
              <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                {value}
              </p>
            </div>
            <div className={`rounded-lg p-2.5 ${accentClass}`}>
              <Icon className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs">
            <span className="font-medium text-slate-600">{changeLabel}</span>
            <span className="inline-flex items-center gap-0.5 font-medium text-blue-700 group-hover:underline">
              View <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}