import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ShieldCheck, FileText, MapPin } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUserProfile } from '@/lib/auth';
import { StatusBadge } from '@/components/shared/status-badge';
import { SiteReviewPanel } from '@/components/sites/site-review-panel';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default async function MiningSiteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await getCurrentUserProfile();
  const supabase = await createClient();

  const { data: site } = await supabase
    .from('mining_sites')
    .select('*, organizations(name, registration_number)')
    .eq('id', id)
    .single();

  if (!site) notFound();

  const { data: reviews } = await supabase
    .from('mining_site_reviews')
    .select('id, previous_status, new_status, comments, reviewed_at, profiles(full_name)')
    .eq('site_id', id)
    .order('reviewed_at', { ascending: false });

  const canReview =
    profile && ['super_admin', 'government_official'].includes(profile.role);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <Link
            href="/sites"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Mining Sites
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {site.name}
          </h1>
          <p className="font-mono text-xs text-slate-500">{site.site_reference}</p>
        </div>
        <StatusBadge status={site.status} />
      </div>

      {/* Clear separation: User-Submitted Info vs. Institutional Verification */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-slate-200 bg-white shadow-xs">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <FileText className="h-4 w-4 text-slate-600" />
              Submitted Site Information
            </CardTitle>
            <CardDescription className="text-xs">
              Data declared by the registering cooperative or operator
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs text-slate-500">Cooperative</p>
              <p className="font-medium text-slate-900">{site.organizations?.name ?? '—'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">County / District</p>
              <p className="font-medium text-slate-900">
                {site.county} &bull; {site.district}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Community</p>
              <p className="font-medium text-slate-900">{site.community || '—'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">GPS Coordinates</p>
              <p className="inline-flex items-center gap-1 font-mono text-xs font-medium text-slate-900">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                {site.latitude}, {site.longitude}
              </p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs text-slate-500">Description</p>
              <p className="mt-0.5 text-xs text-slate-700">
                {site.description || 'No description provided.'}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white shadow-xs">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Institutional Verification
            </CardTitle>
            <CardDescription className="text-xs">
              Official regulatory review status and decision controls
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg bg-slate-50 p-3 text-xs">
              <p className="text-slate-500">
                Current Status:{' '}
                <strong className="capitalize text-slate-900">
                  {site.status.replace(/_/g, ' ')}
                </strong>
              </p>
              {site.verified_at && (
                <p className="mt-1 text-emerald-700">
                  Verified on {new Date(site.verified_at).toLocaleString()}
                </p>
              )}
            </div>

            {canReview ? (
              <SiteReviewPanel siteId={site.id} currentStatus={site.status} />
            ) : (
              <p className="text-xs text-slate-500">
                Only authorized government officials can modify verification status.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Review History */}
      <Card className="border-slate-200 bg-white shadow-xs">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Review &amp; Activity History</CardTitle>
        </CardHeader>
        <CardContent>
          {!reviews || reviews.length === 0 ? (
            <p className="text-xs text-slate-500">No official reviews recorded yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {reviews.map((rev: any) => (
                <li key={rev.id} className="py-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-slate-900">
                      {rev.profiles?.full_name ?? 'Official Reviewer'} changed status from{' '}
                      <span className="capitalize">{rev.previous_status.replace(/_/g, ' ')}</span> to{' '}
                      <span className="font-semibold capitalize">{rev.new_status.replace(/_/g, ' ')}</span>
                    </span>
                    <span className="text-slate-500">
                      {new Date(rev.reviewed_at).toLocaleString()}
                    </span>
                  </div>
                  {rev.comments && (
                    <p className="mt-1 text-slate-600">&ldquo;{rev.comments}&rdquo;</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}