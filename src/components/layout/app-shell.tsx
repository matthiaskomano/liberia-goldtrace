'use client';

import { useState } from 'react';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { Sidebar } from './sidebar';
import { Topbar } from './topbar';
import { SyncStatusBar } from '@/components/offline/sync-status-bar';
import { AppRole } from '@/types/roles';

interface AppShellProps {
  children: React.ReactNode;
  userName: string;
  userEmail: string;
  role: AppRole;
}

export function AppShell({
  children,
  userName,
  userEmail,
  role,
}: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      {/* Desktop Sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:z-40 lg:flex">
        <Sidebar role={role} />
      </div>

      {/* Mobile Drawer */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-64 border-none p-0 bg-[#0B1F3A]">
          <Sidebar role={role} onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col lg:pl-64">
        <Topbar
          userName={userName}
          userEmail={userEmail}
          role={role}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />
        <main className="flex-1 p-4 lg:p-6">
          <SyncStatusBar />
          {children}
        </main>
      </div>
    </div>
  );
}