'use client';

import { useState } from 'react';
import { Users, Building2, ShieldAlert, Loader2, Plus } from 'lucide-react';
import {
  createOrganizationAction,
  createUserAction,
  updateUserAccessAction,
} from '@/app/actions/admin';
import { LIBERIA_COUNTIES } from '@/lib/constants';
import { AppRole, ROLE_LABELS } from '@/types/roles';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

type AdminTab = 'users' | 'organizations' | 'audit';

interface AdminClientProps {
  users: any[];
  organizations: any[];
  auditLogs: any[];
}

export function AdminClient({ users, organizations, auditLogs }: AdminClientProps) {
  const [tab, setTab] = useState<AdminTab>('users');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleCreateUser(formData: FormData) {
    setLoading(true);
    setFeedback(null);
    const res = await createUserAction(formData);
    setFeedback(res?.error ? `Error: ${res.error}` : 'User account created successfully.');
    setLoading(false);
  }

  async function handleCreateOrg(formData: FormData) {
    setLoading(true);
    setFeedback(null);
    const res = await createOrganizationAction(formData);
    setFeedback(res?.error ? `Error: ${res.error}` : 'Organization created successfully.');
    setLoading(false);
  }

  async function handleToggleUser(u: any) {
    setLoading(true);
    setFeedback(null);
    const res = await updateUserAccessAction({
      userId: u.id,
      previousRole: u.role,
      newRole: u.role,
      previousActive: u.is_active,
      newActive: !u.is_active,
    });
    setFeedback(res?.error ? `Error: ${res.error}` : 'User account status updated.');
    setLoading(false);
  }

  async function handleRoleChange(u: any, newRole: AppRole) {
    setLoading(true);
    setFeedback(null);
    const res = await updateUserAccessAction({
      userId: u.id,
      previousRole: u.role,
      newRole,
      previousActive: u.is_active,
      newActive: u.is_active,
    });
    setFeedback(res?.error ? `Error: ${res.error}` : `Updated role to ${ROLE_LABELS[newRole]}.`);
    setLoading(false);
  }

  return (
    <div className="space-y-6">
      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          variant={tab === 'users' ? 'default' : 'outline'}
          className={tab === 'users' ? 'bg-[#0B1F3A] text-white' : ''}
          onClick={() => setTab('users')}
        >
          <Users className="mr-1.5 h-4 w-4" />
          Users ({users.length})
        </Button>
        <Button
          type="button"
          size="sm"
          variant={tab === 'organizations' ? 'default' : 'outline'}
          className={tab === 'organizations' ? 'bg-[#0B1F3A] text-white' : ''}
          onClick={() => setTab('organizations')}
        >
          <Building2 className="mr-1.5 h-4 w-4" />
          Organizations ({organizations.length})
        </Button>
        <Button
          type="button"
          size="sm"
          variant={tab === 'audit' ? 'default' : 'outline'}
          className={tab === 'audit' ? 'bg-[#0B1F3A] text-white' : ''}
          onClick={() => setTab('audit')}
        >
          <ShieldAlert className="mr-1.5 h-4 w-4" />
          Audit Logs ({auditLogs.length})
        </Button>
      </div>

      {feedback && (
        <div className="rounded-lg border border-slate-200 bg-slate-100 px-4 py-2.5 text-xs font-medium text-slate-800">
          {feedback}
        </div>
      )}

      {/* USERS TAB */}
      {tab === 'users' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="border-slate-200 bg-white shadow-xs">
            <CardHeader>
              <CardTitle className="text-base font-semibold">Provision New User</CardTitle>
              <CardDescription className="text-xs">
                Create an authorized account and assign its role and organization.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form action={handleCreateUser} className="space-y-3">
                <div className="space-y-1">
                  <Label htmlFor="full_name">Full Name *</Label>
                  <Input id="full_name" name="full_name" required placeholder="e.g. Samuel Kollie" />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="email">Official Email *</Label>
                  <Input id="email" name="email" type="email" required placeholder="user@org.lr" />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="password">Temporary Password *</Label>
                  <Input id="password" name="password" type="password" required minLength={8} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="role">System Role *</Label>
                  <select
                    id="role"
                    name="role"
                    defaultValue="cooperative_manager"
                    className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
                  >
                    {Object.entries(ROLE_LABELS).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="organization_id">Organization</Label>
                  <select
                    id="organization_id"
                    name="organization_id"
                    className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
                  >
                    <option value="">None / System-wide</option>
                    {organizations.map((org) => (
                      <option key={org.id} value={org.id}>
                        {org.name} ({org.org_type})
                      </option>
                    ))}
                  </select>
                </div>
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-700 text-white hover:bg-blue-800"
                >
                  {loading ? (
                    <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="mr-1.5 h-4 w-4" />
                  )}
                  Create User Account
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="border-slate-200 bg-white shadow-xs lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base font-semibold">Registered Users</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Access</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((u) => (
                    <TableRow key={u.id}>
                      <TableCell>
                        <p className="text-xs font-semibold text-slate-900">{u.full_name}</p>
                        <p className="text-[11px] text-slate-500">{u.email}</p>
                      </TableCell>
                      <TableCell>
                        <select
                          defaultValue={u.role}
                          disabled={loading}
                          onChange={(e) => handleRoleChange(u, e.target.value as AppRole)}
                          className="h-8 rounded-md border border-slate-200 bg-white px-2 text-xs"
                        >
                          {Object.entries(ROLE_LABELS).map(([key, label]) => (
                            <option key={key} value={key}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={u.is_active ? 'verified' : 'suspended'} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={loading}
                          onClick={() => handleToggleUser(u)}
                        >
                          {u.is_active ? 'Deactivate' : 'Activate'}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ORGANIZATIONS TAB */}
      {tab === 'organizations' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="border-slate-200 bg-white shadow-xs">
            <CardHeader>
              <CardTitle className="text-base font-semibold">Add Organization</CardTitle>
              <CardDescription className="text-xs">
                Register a mining cooperative, licensed gold dealer, or government agency.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form action={handleCreateOrg} className="space-y-3">
                <div className="space-y-1">
                  <Label htmlFor="org_name">Organization Name *</Label>
                  <Input id="org_name" name="name" required placeholder="e.g. Lofa Miners Coop" />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="org_type">Organization Type *</Label>
                  <select
                    id="org_type"
                    name="org_type"
                    className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
                  >
                    <option value="cooperative">Mining Cooperative</option>
                    <option value="dealer">Licensed Gold Dealer</option>
                    <option value="government">Government Department</option>
                    <option value="audit_body">Audit / Oversight Body</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="registration_number">Registration / License No. *</Label>
                  <Input
                    id="registration_number"
                    name="registration_number"
                    required
                    placeholder="e.g. COOP-LOF-012"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="county">County</Label>
                  <select
                    id="county"
                    name="county"
                    className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
                  >
                    <option value="">Select county</option>
                    {LIBERIA_COUNTIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="contact_email">Contact Email</Label>
                  <Input id="contact_email" name="contact_email" type="email" />
                </div>
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-700 text-white hover:bg-blue-800"
                >
                  {loading && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
                  Register Organization
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="border-slate-200 bg-white shadow-xs lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base font-semibold">Registered Organizations</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Reg. No.</TableHead>
                    <TableHead>County</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {organizations.map((org) => (
                    <TableRow key={org.id}>
                      <TableCell className="text-xs font-semibold text-slate-900">
                        {org.name}
                      </TableCell>
                      <TableCell className="text-xs capitalize text-slate-600">
                        {org.org_type.replace(/_/g, ' ')}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-slate-700">
                        {org.registration_number ?? '—'}
                      </TableCell>
                      <TableCell className="text-xs text-slate-600">
                        {org.county ?? '—'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}

      {/* AUDIT LOGS TAB */}
      {tab === 'audit' && (
        <Card className="border-slate-200 bg-white shadow-xs">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Immutable System Audit Trail</CardTitle>
            <CardDescription className="text-xs">
              Append-only log of sensitive platform operations. Records cannot be edited or deleted by users.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Record Type</TableHead>
                  <TableHead>Reason / Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {auditLogs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="text-xs text-slate-600">
                      {new Date(log.created_at).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-xs font-medium text-slate-900">
                      {log.profiles?.full_name ?? 'System'}
                    </TableCell>
                    <TableCell className="font-mono text-xs font-semibold text-slate-800">
                      {log.action}
                    </TableCell>
                    <TableCell className="text-xs text-slate-600">{log.record_type}</TableCell>
                    <TableCell className="text-xs text-slate-600">{log.reason ?? '—'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}