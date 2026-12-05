import { redirect } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import { getCurrentUserProfile } from '@/lib/auth';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getCurrentUserProfile();

  if (!profile || !profile.is_active) {
    redirect('/login');
  }

  return (
    <AppShell
      userName={profile.full_name}
      userEmail={profile.email}
      role={profile.role}
    >
      {children}
    </AppShell>
  );
}