import Link from 'next/link';
import {
  MapPin,
  Pickaxe,
  Package,
  ArrowLeftRight,
  QrCode,
  Sun,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  FileBarChart2,
  Leaf,
  Satellite,
  Globe,
  Clock,
  ShieldCheck,
  UserCheck,
  Sparkles,
} from 'lucide-react';
import { getDashboardData } from '@/lib/dashboard-data';
import { getCurrentUserProfile } from '@/lib/auth';
import { StatusBadge } from '@/components/shared/status-badge';
import { ProductionTrendChart } from '@/components/dashboard/production-trend-chart';
import { BatchDistributionChart } from '@/components/dashboard/batch-distribution-chart';
import { MiningMapWrapper } from '@/components/dashboard/mining-map-wrapper';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const MINE_TO_MARKET_STEPS = [
  {
    label: 'Mining Site\nRegistration',
    icon: MapPin,
    bg: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  },
  {
    label: 'Production\nRecording',
    icon: Pickaxe,
    bg: 'bg-blue-50 text-blue-700 ring-blue-200',
  },
  {
    label: 'QR Batch\nIdentification',
    icon: Package,
    bg: 'bg-amber-50 text-amber-700 ring-amber-200',
  },
  {
    label: 'Transaction\nTracking',
    icon: ArrowLeftRight,
    bg: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  },
  {
    label: 'Reports &\nAnalytics',
    icon: FileBarChart2,
    bg: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  },
];

function getActivityIcon(eventType?: string) {
  const type = (eventType ?? '').toUpperCase();
  if (type.includes('TRANSFER') || type.includes('TRANSACTION')) {
    return { Icon: ArrowLeftRight, bg: 'bg-emerald-600' };
  }
  if (type.includes('VERIFIED')) {
    return { Icon: CheckCircle2, bg: 'bg-amber-500' };
  }
  if (type.includes('SITE')) {
    return { Icon: MapPin, bg: 'bg-teal-600' };
  }
  if (type.includes('PRODUCTION')) {
    return { Icon: Pickaxe, bg: 'bg-blue-600' };
  }
  if (type.includes('LOGIN') || type.includes('USER')) {
    return { Icon: UserCheck, bg: 'bg-indigo-600' };
  }
  return { Icon: ShieldCheck, bg: 'bg-blue-600' };
}

export default async function DashboardPage() {
  const [data, profile] = await Promise.all([
    getDashboardData(),
    getCurrentUserProfile(),
  ]);

  const firstName = profile?.full_name?.trim().split(' ')[0] || 'Admin';
  const now = new Date();
  const formattedDate = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Africa/Monrovia',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(now);
  const formattedTime = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Africa/Monrovia',
    hour: '2-digit',
    minute: '2-digit',
  }).format(now);

  const featuredBatch: any = data.recentBatches[0] ?? null;

  return (
    <div className="space-y-5">
      {/* Row 1: Welcome Header + Monrovia Weather & Time Pill */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0B1E36]">
            Welcome back, {firstName}!
          </h1>
          <p className="text-sm text-slate-500">
            Here&apos;s what&apos;s happening with the gold traceability system today.
          </p>
        </div>

        <div className="inline-flex items-center gap-4 self-start rounded-xl border border-slate-200/80 bg-white px-4 py-2.5 shadow-xs md:self-auto">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-50 text-amber-500">
              <Sun className="h-4 w-4" />
            </div>
            <div className="leading-tight">
              <p className="text-[11px] font-medium text-slate-500">Monrovia, Liberia</p>
              <p className="text-xs font-bold text-slate-900">
                28&deg;C{' '}
                <span className="font-normal text-slate-500">Partly cloudy</span>
              </p>
            </div>
          </div>

          <div className="h-7 w-px bg-slate-200" />

          <div className="text-right leading-tight">
            <p className="text-[11px] font-medium text-slate-500">{formattedDate}</p>
            <p className="text-xs font-bold text-slate-900">{formattedTime}</p>
          </div>
        </div>
      </div>

      {/* Row 2: 4 KPI Cards + Dark Scan Gold Batch QR Card */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {/* KPI 1 */}
        <Card className="rounded-xl border-slate-200/80 bg-white shadow-xs">
          <CardContent className="flex items-start gap-3.5 p-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white shadow-xs">
              <MapPin className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-slate-500">
                Registered Mining Sites
              </p>
              <p className="mt-0.5 text-2xl font-bold text-slate-900">
                {data.kpis.totalSites}
              </p>
              <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-emerald-600">
                <TrendingUp className="h-3 w-3" />
                {data.kpis.sitesThisWeek} new this week
              </p>
              <Link
                href="/sites"
                className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#1D63B8] hover:underline"
              >
                View all sites <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* KPI 2 */}
        <Card className="rounded-xl border-slate-200/80 bg-white shadow-xs">
          <CardContent className="flex items-start gap-3.5 p-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white shadow-xs">
              <Pickaxe className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-slate-500">
                Production Records
              </p>
              <p className="mt-0.5 text-2xl font-bold text-slate-900">
                {data.kpis.totalProductionRecords}
              </p>
              <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-emerald-600">
                <TrendingUp className="h-3 w-3" />
                {data.kpis.productionThisWeek} new this week
              </p>
              <Link
                href="/production"
                className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#1D63B8] hover:underline"
              >
                View records <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* KPI 3 */}
        <Card className="rounded-xl border-slate-200/80 bg-white shadow-xs">
          <CardContent className="flex items-start gap-3.5 p-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-500 text-white shadow-xs">
              <Package className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-slate-500">
                Gold Batches
              </p>
              <p className="mt-0.5 text-2xl font-bold text-slate-900">
                {data.kpis.totalBatches}
              </p>
              <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-emerald-600">
                <TrendingUp className="h-3 w-3" />
                {data.kpis.batchesThisWeek} new this week
              </p>
              <Link
                href="/batches"
                className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#1D63B8] hover:underline"
              >
                View batches <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* KPI 4 */}
        <Card className="rounded-xl border-slate-200/80 bg-white shadow-xs">
          <CardContent className="flex items-start gap-3.5 p-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white shadow-xs">
              <ArrowLeftRight className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-slate-500">
                Transactions
              </p>
              <p className="mt-0.5 text-2xl font-bold text-slate-900">
                {data.kpis.totalTransactions}
              </p>
              <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-emerald-600">
                <TrendingUp className="h-3 w-3" />
                {data.kpis.transactionsThisWeek} new this week
              </p>
              <Link
                href="/transactions"
                className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#1D63B8] hover:underline"
              >
                View transactions <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Card 5: Scan Gold Batch QR Dark Card */}
        <Card className="rounded-xl border-none bg-[#0B1E36] text-white shadow-sm sm:col-span-2 xl:col-span-1">
          <CardContent className="flex h-full flex-col justify-between gap-3 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-600/90 text-white">
                <QrCode className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-white">
                  Scan Gold Batch QR
                </p>
                <p className="truncate text-[11px] text-slate-300">
                  View complete batch history
                </p>
              </div>
            </div>
            <Link href="/scanner" className="w-full">
              <Button className="w-full bg-[#1D63B8] text-xs font-semibold text-white hover:bg-[#175199]">
                <QrCode className="mr-2 h-4 w-4" />
                Scan QR Code
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Row 3: Map + Production Trend + Batch Distribution (Left 9 cols) | Recent Activity (Right 3 cols) */}
      <div className="grid gap-4 xl:grid-cols-12">
        {/* Left/Center Visualization Trio */}
        <div className="grid gap-4 lg:grid-cols-12 xl:col-span-9">
          {/* Mining Sites Map */}
          <Card className="rounded-xl border-slate-200/80 bg-white shadow-xs lg:col-span-5">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#0B1E36]" />
                <CardTitle className="text-sm font-bold text-[#0B1E36]">
                  Mining Sites Map
                </CardTitle>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Live
                </span>
              </div>
              <Link
                href="/map"
                className="text-[11px] font-semibold text-[#1D63B8] hover:underline"
              >
                Full Map &rarr;
              </Link>
            </CardHeader>
            <CardContent className="space-y-2.5">
              <MiningMapWrapper sites={data.mapSites} />
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" /> Verified
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-amber-500" /> Pending
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-blue-600" /> Under Review
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-red-500" /> Rejected
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Gold Production Trend */}
          <Card className="rounded-xl border-slate-200/80 bg-white shadow-xs lg:col-span-4">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-bold text-[#0B1E36]">
                Gold Production Trend
              </CardTitle>
              <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10.5px] font-medium text-slate-600">
                Last 6 Months
              </span>
            </CardHeader>
            <CardContent>
              <ProductionTrendChart data={data.productionTrend} />
            </CardContent>
          </Card>

          {/* Batch Distribution */}
          <Card className="rounded-xl border-slate-200/80 bg-white shadow-xs lg:col-span-3">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-bold text-[#0B1E36]">
                Batch Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <BatchDistributionChart data={data.batchDistribution} />
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Recent Activity */}
        <Card className="rounded-xl border-slate-200/80 bg-white shadow-xs xl:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-bold text-[#0B1E36]">
              Recent Activity
            </CardTitle>
            <Link
              href="/reports"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1D63B8] hover:underline"
            >
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent>
            {data.recentEvents.length === 0 ? (
              <p className="py-10 text-center text-xs text-slate-500">
                No recent activity recorded yet.
              </p>
            ) : (
              <ul className="space-y-4">
                {data.recentEvents.slice(0, 5).map((ev: any) => {
                  const { Icon, bg } = getActivityIcon(ev.event_type);
                  return (
                    <li key={ev.id} className="flex items-start gap-3">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white ${bg}`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1 leading-snug">
                        <p className="line-clamp-2 text-xs font-semibold text-slate-900">
                          {ev.description}
                        </p>
                        {ev.gold_batches?.batch_code && (
                          <p className="mt-0.5 font-mono text-[11px] text-slate-600">
                            Batch {ev.gold_batches.batch_code}
                          </p>
                        )}
                        <p className="mt-0.5 text-[10.5px] text-slate-400">
                          {new Date(ev.created_at).toLocaleString([], {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Row 4: Recent Transactions + Gold Batch Details Spotlight */}
      <div className="grid gap-4 xl:grid-cols-12">
        {/* Recent Transactions */}
        <Card className="rounded-xl border-slate-200/80 bg-white shadow-xs xl:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div className="flex items-center gap-2">
              <ArrowLeftRight className="h-4 w-4 text-[#0B1E36]" />
              <CardTitle className="text-sm font-bold text-[#0B1E36]">
                Recent Transactions
              </CardTitle>
            </div>
            <Link
              href="/transactions"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1D63B8] hover:underline"
            >
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/90 hover:bg-slate-50/90">
                  <TableHead className="text-[11px] font-semibold text-slate-600">
                    Date
                  </TableHead>
                  <TableHead className="text-[11px] font-semibold text-slate-600">
                    Batch ID
                  </TableHead>
                  <TableHead className="text-[11px] font-semibold text-slate-600">
                    From
                  </TableHead>
                  <TableHead className="text-[11px] font-semibold text-slate-600">
                    To
                  </TableHead>
                  <TableHead className="text-[11px] font-semibold text-slate-600">
                    Quantity
                  </TableHead>
                  <TableHead className="text-[11px] font-semibold text-slate-600">
                    Status
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.recentTransactions.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="py-8 text-center text-xs text-slate-500"
                    >
                      No transactions recorded yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  data.recentTransactions.slice(0, 5).map((tx: any) => (
                    <TableRow key={tx.id}>
                      <TableCell className="whitespace-nowrap text-xs text-slate-600">
                        {tx.tx_date
                          ? new Date(tx.tx_date).toLocaleDateString([], {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })
                          : tx.transaction_ref}
                      </TableCell>
                      <TableCell className="font-mono text-xs font-semibold text-[#0B1E36]">
                        {tx.gold_batches?.batch_code ?? tx.transaction_ref}
                      </TableCell>
                      <TableCell className="max-w-[120px] truncate text-xs text-slate-600">
                        {tx.seller?.name ?? 'Cooperative'}
                      </TableCell>
                      <TableCell className="max-w-[120px] truncate text-xs text-slate-600">
                        {tx.buyer?.name ?? 'Licensed Dealer'}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-xs font-semibold text-slate-900">
                        {tx.quantity} {tx.unit === 'kilograms' ? 'kg' : 'g'}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={tx.status} />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Gold Batch Details Spotlight Card */}
        <Card className="rounded-xl border-slate-200/80 bg-white shadow-xs xl:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div className="flex items-center gap-2">
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                <Sparkles className="h-3 w-3" />
              </div>
              <CardTitle className="text-sm font-bold text-[#0B1E36]">
                Gold Batch Details
              </CardTitle>
            </div>
            <Link
              href="/batches"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1D63B8] hover:underline"
            >
              View all batches <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent>
            {!featuredBatch ? (
              <div className="py-10 text-center text-xs text-slate-500">
                No gold batches registered yet.
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-col gap-4 sm:flex-row">
                  {/* Gold Visual Accent Tile */}
                  <div className="relative flex h-28 w-full shrink-0 flex-col items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#F5C542] via-[#D49B27] to-[#7C5308] p-3 text-center text-white shadow-inner sm:w-32">
                    <Package className="h-8 w-8 text-amber-100 drop-shadow-xs" />
                    <span className="mt-1.5 font-mono text-[10px] font-bold tracking-wider text-amber-50">
                      VERIFIED LOT
                    </span>
                  </div>

                  {/* Key Batch Specs */}
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-bold text-[#0B1E36]">
                          {featuredBatch.batch_code}
                        </span>
                        <StatusBadge status={featuredBatch.status} />
                      </div>
                      <Link
                        href={`/batches/${featuredBatch.id}`}
                        title="Open Batch QR Label"
                        className="rounded-md border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-50"
                      >
                        <QrCode className="h-5 w-5" />
                      </Link>
                    </div>

                    <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                      <dt className="text-slate-500">Quantity:</dt>
                      <dd className="font-semibold text-slate-900">
                        {featuredBatch.reported_quantity}{' '}
                        {featuredBatch.unit === 'kilograms' ? 'kg' : 'g'}
                      </dd>

                      <dt className="text-slate-500">Created:</dt>
                      <dd className="font-medium text-slate-800">
                        {featuredBatch.created_at
                          ? new Date(featuredBatch.created_at).toLocaleDateString([], {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })
                          : '—'}
                      </dd>

                      <dt className="text-slate-500">Site:</dt>
                      <dd className="truncate font-medium text-slate-800">
                        {featuredBatch.mining_sites?.name ?? '—'}
                      </dd>

                      <dt className="text-slate-500">Current Owner:</dt>
                      <dd className="truncate font-medium text-slate-800">
                        {featuredBatch.custodian?.name ??
                          featuredBatch.organizations?.name ??
                          'Registered Custodian'}
                      </dd>
                    </dl>
                  </div>
                </div>

                <Link
                  href={`/batches/${featuredBatch.id}/traceability`}
                  className="block w-full"
                >
                  <Button className="w-full bg-[#1D63B8] text-xs font-semibold text-white hover:bg-[#175199]">
                    <Clock className="mr-2 h-4 w-4" />
                    View Full History
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Row 5: From Mine to Market Stepper + Environmental Monitoring (Future Phase) */}
      <div className="grid gap-4 xl:grid-cols-12">
        {/* From Mine to Market */}
        <Card className="rounded-xl border-slate-200/80 bg-white shadow-xs xl:col-span-8">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold text-[#0B1E36]">
              From Mine to Market &mdash; Fully Tracked
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap items-center justify-between gap-3">
              {MINE_TO_MARKET_STEPS.map((step, index) => {
                const StepIcon = step.icon;
                return (
                  <div key={step.label} className="flex items-center gap-3">
                    <div className="flex flex-col items-center text-center">
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-full ring-1 ${step.bg}`}
                      >
                        <StepIcon className="h-5 w-5" />
                      </div>
                      <p className="mt-2 whitespace-pre-line text-[11px] font-semibold leading-tight text-slate-700">
                        {step.label}
                      </p>
                    </div>
                    {index < MINE_TO_MARKET_STEPS.length - 1 && (
                      <ArrowRight className="hidden h-4 w-4 text-slate-300 sm:block" />
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Environmental Monitoring (Future Phase) */}
        <Card className="rounded-xl border-emerald-200/80 bg-gradient-to-br from-emerald-50/90 to-teal-50/70 shadow-xs xl:col-span-4">
          <CardContent className="flex h-full items-center justify-between gap-4 p-5">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                  <Leaf className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-bold text-emerald-950">
                  Environmental Monitoring (Future Phase)
                </h3>
              </div>
              <p className="text-xs leading-relaxed text-emerald-900/80">
                Use satellite imagery and maps to detect potential environmental changes for
                human verification.
              </p>
              <Link href="/map" className="inline-block pt-1">
                <Button
                  size="sm"
                  className="h-8 bg-emerald-800 text-xs font-semibold text-white hover:bg-emerald-900"
                >
                  Learn More <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>

            <div className="hidden shrink-0 flex-col items-center gap-2 text-emerald-700/70 sm:flex">
              <Satellite className="h-7 w-7" />
              <Globe className="h-12 w-12 text-emerald-600/80" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}