'use client';

import { useMemo, useState } from 'react';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import { LIBERIA_COUNTIES } from '@/lib/constants';
import {
  exportToCsv,
  exportToExcel,
  exportToPdf,
  ExportColumn,
} from '@/lib/export-utils';
import { StatusBadge } from '@/components/shared/status-badge';
import { ProductionByCountyChart } from './production-by-county-chart';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

type ReportTab = 'sites' | 'production' | 'batches' | 'transactions' | 'activity';

interface ReportsClientProps {
  sites: any[];
  production: any[];
  batches: any[];
  transactions: any[];
  auditLogs: any[];
  cooperatives: { id: string; name: string }[];
  canViewActivity: boolean;
}

export function ReportsClient({
  sites,
  production,
  batches,
  transactions,
  auditLogs,
  cooperatives,
  canViewActivity,
}: ReportsClientProps) {
  const [activeTab, setActiveTab] = useState<ReportTab>('production');
  const [county, setCounty] = useState('');
  const [coopId, setCoopId] = useState('');
  const [status, setStatus] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  function inDateRange(dateStr: string) {
    if (!dateStr) return true;
    const d = dateStr.slice(0, 10);
    if (dateFrom && d < dateFrom) return false;
    if (dateTo && d > dateTo) return false;
    return true;
  }

  const filteredSites = useMemo(
    () =>
      sites.filter((s) => {
        if (county && s.county !== county) return false;
        if (coopId && s.cooperative_id !== coopId) return false;
        if (status && s.status !== status) return false;
        return inDateRange(s.registration_date);
      }),
    [sites, county, coopId, status, dateFrom, dateTo]
  );

  const filteredProduction = useMemo(
    () =>
      production.filter((p) => {
        if (county && p.mining_sites?.county !== county) return false;
        if (coopId && p.cooperative_id !== coopId) return false;
        return inDateRange(p.production_date);
      }),
    [production, county, coopId, dateFrom, dateTo]
  );

  const filteredBatches = useMemo(
    () =>
      batches.filter((b) => {
        if (county && b.mining_sites?.county !== county) return false;
        if (coopId && b.cooperative_id !== coopId) return false;
        if (status && b.status !== status) return false;
        return inDateRange(b.created_at);
      }),
    [batches, county, coopId, status, dateFrom, dateTo]
  );

  const filteredTransactions = useMemo(
    () =>
      transactions.filter((t) => {
        if (status && t.status !== status) return false;
        if (coopId && t.seller_org_id !== coopId && t.buyer_org_id !== coopId) return false;
        return inDateRange(t.tx_date);
      }),
    [transactions, coopId, status, dateFrom, dateTo]
  );

  const filteredActivity = useMemo(
    () => auditLogs.filter((a) => inDateRange(a.created_at)),
    [auditLogs, dateFrom, dateTo]
  );

  // Aggregate production by county for chart
  const productionByCounty = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of filteredProduction) {
      const c = p.mining_sites?.county ?? 'Unknown';
      const grams =
        p.unit === 'kilograms'
          ? Number(p.reported_quantity) * 1000
          : Number(p.reported_quantity);
      map.set(c, (map.get(c) ?? 0) + grams);
    }
    return Array.from(map.entries()).map(([countyName, grams]) => ({
      county: countyName,
      grams: Math.round(grams * 100) / 100,
    }));
  }, [filteredProduction]);

  function getActiveExportPayload(): {
    filename: string;
    title: string;
    columns: ExportColumn[];
    rows: Record<string, unknown>[];
  } {
    if (activeTab === 'sites') {
      return {
        filename: 'liberia-goldtrace-mining-sites-report',
        title: 'Registered Mining Sites & Verification Report',
        columns: [
          { header: 'Reference', key: 'ref' },
          { header: 'Site Name', key: 'name' },
          { header: 'County', key: 'county' },
          { header: 'Cooperative', key: 'coop' },
          { header: 'Status', key: 'status' },
          { header: 'Registration Date', key: 'date' },
        ],
        rows: filteredSites.map((s) => ({
          ref: s.site_reference,
          name: s.name,
          county: s.county,
          coop: s.organizations?.name ?? '—',
          status: s.status,
          date: s.registration_date,
        })),
      };
    }

    if (activeTab === 'production') {
      return {
        filename: 'liberia-goldtrace-production-report',
        title: 'Gold Production Report (By Site & Cooperative)',
        columns: [
          { header: 'Date', key: 'date' },
          { header: 'Site', key: 'site' },
          { header: 'County', key: 'county' },
          { header: 'Cooperative', key: 'coop' },
          { header: 'Quantity', key: 'qty' },
          { header: 'Unit', key: 'unit' },
        ],
        rows: filteredProduction.map((p) => ({
          date: p.production_date,
          site: p.mining_sites?.name ?? '—',
          county: p.mining_sites?.county ?? '—',
          coop: p.organizations?.name ?? '—',
          qty: p.reported_quantity,
          unit: p.unit,
        })),
      };
    }

    if (activeTab === 'batches') {
      return {
        filename: 'liberia-goldtrace-batches-report',
        title: 'Gold Batches & Verification Report',
        columns: [
          { header: 'Batch ID', key: 'code' },
          { header: 'Source Site', key: 'site' },
          { header: 'Reported Qty', key: 'reported' },
          { header: 'Remaining Qty', key: 'remaining' },
          { header: 'Custodian', key: 'custodian' },
          { header: 'Status', key: 'status' },
        ],
        rows: filteredBatches.map((b) => ({
          code: b.batch_code,
          site: b.mining_sites?.name ?? '—',
          reported: `${b.reported_quantity} ${b.unit}`,
          remaining: `${b.remaining_quantity} ${b.unit}`,
          custodian: b.custodian?.name ?? '—',
          status: b.status,
        })),
      };
    }

    if (activeTab === 'transactions') {
      return {
        filename: 'liberia-goldtrace-transactions-report',
        title: 'Gold Movement & Transaction Report',
        columns: [
          { header: 'Ref', key: 'ref' },
          { header: 'Batch ID', key: 'batch' },
          { header: 'Type', key: 'type' },
          { header: 'Seller', key: 'seller' },
          { header: 'Buyer', key: 'buyer' },
          { header: 'Quantity', key: 'qty' },
          { header: 'Status', key: 'status' },
        ],
        rows: filteredTransactions.map((t) => ({
          ref: t.transaction_ref,
          batch: t.gold_batches?.batch_code ?? '—',
          type: t.tx_type,
          seller: t.seller?.name ?? '—',
          buyer: t.buyer?.name ?? '—',
          qty: `${t.quantity} ${t.unit}`,
          status: t.status,
        })),
      };
    }

    return {
      filename: 'liberia-goldtrace-user-activity-report',
      title: 'User Activity & Audit Trail Report',
      columns: [
        { header: 'Timestamp', key: 'time' },
        { header: 'User', key: 'user' },
        { header: 'Action', key: 'action' },
        { header: 'Record Type', key: 'type' },
        { header: 'Reason', key: 'reason' },
      ],
      rows: filteredActivity.map((a) => ({
        time: new Date(a.created_at).toLocaleString(),
        user: a.profiles?.full_name ?? 'System',
        action: a.action,
        type: a.record_type,
        reason: a.reason ?? '—',
      })),
    };
  }

  const tabs: { id: ReportTab; label: string }[] = [
    { id: 'production', label: `Production (${filteredProduction.length})` },
    { id: 'sites', label: `Mining Sites (${filteredSites.length})` },
    { id: 'batches', label: `Gold Batches (${filteredBatches.length})` },
    { id: 'transactions', label: `Transactions (${filteredTransactions.length})` },
    ...(canViewActivity
      ? [{ id: 'activity' as ReportTab, label: `User Activity (${filteredActivity.length})` }]
      : []),
  ];

  return (
    <div className="space-y-6">
      {/* Report Tabs + Export Buttons */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <Button
              key={tab.id}
              type="button"
              size="sm"
              variant={activeTab === tab.id ? 'default' : 'outline'}
              className={
                activeTab === tab.id ? 'bg-[#0B1F3A] text-white hover:bg-[#0B1F3A]/90' : ''
              }
              onClick={() => {
                setActiveTab(tab.id);
                setStatus('');
              }}
            >
              {tab.label}
            </Button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              const p = getActiveExportPayload();
              exportToCsv(p.filename, p.columns, p.rows);
            }}
          >
            <Download className="mr-1.5 h-4 w-4" />
            CSV
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              const p = getActiveExportPayload();
              exportToExcel(p.filename, activeTab, p.columns, p.rows);
            }}
          >
            <FileSpreadsheet className="mr-1.5 h-4 w-4 text-emerald-700" />
            Excel
          </Button>
          <Button
            type="button"
            size="sm"
            className="bg-blue-700 text-white hover:bg-blue-800"
            onClick={() => {
              const p = getActiveExportPayload();
              exportToPdf(p.filename, p.title, p.columns, p.rows);
            }}
          >
            <FileText className="mr-1.5 h-4 w-4" />
            PDF
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="border-slate-200 bg-white shadow-xs">
        <CardContent className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
          <Input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            aria-label="From date"
          />
          <Input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            aria-label="To date"
          />
          <select
            value={county}
            onChange={(e) => setCounty(e.target.value)}
            className="h-9 rounded-md border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="">All Counties</option>
            {LIBERIA_COUNTIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={coopId}
            onChange={(e) => setCoopId(e.target.value)}
            className="h-9 rounded-md border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="">All Cooperatives</option>
            {cooperatives.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setDateFrom('');
              setDateTo('');
              setCounty('');
              setCoopId('');
              setStatus('');
            }}
          >
            Reset Filters
          </Button>
        </CardContent>
      </Card>

      {/* Production Chart (shown on Production tab) */}
      {activeTab === 'production' && (
        <Card className="border-slate-200 bg-white shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">
              Reported Gold Production by County
            </CardTitle>
            <CardDescription className="text-xs">
              Aggregated output in grams based on active filters
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ProductionByCountyChart data={productionByCounty} />
          </CardContent>
        </Card>
      )}

      {/* Report Data Table */}
      <Card className="border-slate-200 bg-white shadow-xs">
        <CardContent className="p-0">
          {activeTab === 'production' && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Site</TableHead>
                  <TableHead>County</TableHead>
                  <TableHead>Cooperative</TableHead>
                  <TableHead>Quantity</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProduction.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="text-xs">{p.production_date}</TableCell>
                    <TableCell className="text-xs font-medium">{p.mining_sites?.name}</TableCell>
                    <TableCell className="text-xs">{p.mining_sites?.county}</TableCell>
                    <TableCell className="text-xs">{p.organizations?.name}</TableCell>
                    <TableCell className="text-xs font-semibold">
                      {p.reported_quantity} {p.unit}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {activeTab === 'sites' && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reference</TableHead>
                  <TableHead>Site Name</TableHead>
                  <TableHead>County</TableHead>
                  <TableHead>Cooperative</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSites.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="font-mono text-xs">{s.site_reference}</TableCell>
                    <TableCell className="text-xs font-medium">{s.name}</TableCell>
                    <TableCell className="text-xs">{s.county}</TableCell>
                    <TableCell className="text-xs">{s.organizations?.name}</TableCell>
                    <TableCell>
                      <StatusBadge status={s.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {activeTab === 'batches' && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Batch ID</TableHead>
                  <TableHead>Source Site</TableHead>
                  <TableHead>Reported / Remaining</TableHead>
                  <TableHead>Custodian</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBatches.map((b) => (
                  <TableRow key={b.id}>
                    <TableCell className="font-mono text-xs font-semibold">{b.batch_code}</TableCell>
                    <TableCell className="text-xs">{b.mining_sites?.name}</TableCell>
                    <TableCell className="text-xs">
                      {b.reported_quantity} / {b.remaining_quantity} {b.unit}
                    </TableCell>
                    <TableCell className="text-xs">{b.custodian?.name}</TableCell>
                    <TableCell>
                      <StatusBadge status={b.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {activeTab === 'transactions' && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ref</TableHead>
                  <TableHead>Batch</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Seller &rarr; Buyer</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTransactions.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="font-mono text-xs font-semibold">
                      {t.transaction_ref}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {t.gold_batches?.batch_code}
                    </TableCell>
                    <TableCell className="text-xs capitalize">{t.tx_type}</TableCell>
                    <TableCell className="text-xs">
                      {t.seller?.name} &rarr; {t.buyer?.name}
                    </TableCell>
                    <TableCell className="text-xs font-semibold">
                      {t.quantity} {t.unit}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={t.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {activeTab === 'activity' && canViewActivity && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Record Type</TableHead>
                  <TableHead>Reason</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredActivity.map((a) => (
                  <TableRow key={a.id}>
                    <TableCell className="text-xs">
                      {new Date(a.created_at).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-xs font-medium">
                      {a.profiles?.full_name ?? 'System'}
                    </TableCell>
                    <TableCell className="font-mono text-xs">{a.action}</TableCell>
                    <TableCell className="text-xs">{a.record_type}</TableCell>
                    <TableCell className="text-xs text-slate-600">{a.reason ?? '—'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}