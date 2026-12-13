'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  MapPin,
  Map,
  Pickaxe,
  Package,
  QrCode,
  ArrowLeftRight,
  BarChart3,
  ShieldCheck,
  Wifi,
  WifiOff,
  Landmark,
  ChevronDown,
  LogOut,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { createClient } from '@/lib/supabase/client';
import { AppRole, ROLE_LABELS } from '@/types/roles';
import { getNavItemsForRole, NavItem } from '@/lib/rbac';

const ICON_MAP: Record<NavItem['icon'], React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  MapPin,
  Map,
  Pickaxe,
  Package,
  QrCode,
  ArrowLeftRight,
  BarChart3,
  ShieldCheck,
};

interface SidebarProps {
  role: AppRole;
  onNavigate?: () => void;
}

export function Sidebar({ role, onNavigate }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const navItems = getNavItemsForRole(role);
  const [isOnline, setIsOnline] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    setIsOnline(navigator.onLine);
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  async function handleLogout() {
    setLoggingOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    onNavigate?.();
    router.push('/login');
    router.refresh();
  }

  return (
    <aside className="flex h-full w-64 flex-col bg-[#0B1E36] text-slate-200 select-none">
      {/* Branding */}
      <div className="flex items-center gap-3 px-5 py-5">
        <Image
          src="/images/logo.png"
          alt="Liberia GoldTrace Logo"
          width={44}
          height={44}
          className="h-11 w-11 shrink-0 rounded-lg object-contain"
          priority
        />
        <div className="min-w-0">
          <p className="truncate text-[15px] font-bold tracking-tight text-white">
            Liberia <span className="text-[#F5C542]">GoldTrace</span>
          </p>
          <p className="truncate text-[10.5px] text-slate-400">
            Digital Gold Traceability Platform
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
        {navItems.map((item) => {
          const Icon = ICON_MAP[item.icon];
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-[13.5px] font-medium transition-colors',
                isActive
                  ? 'bg-[#1D63B8] text-white shadow-xs'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Panels: Offline/Online Card, Role Selector, Logout, UNDP UniPod Badge */}
      <div className="space-y-3.5 px-3.5 pb-4 pt-2">
        {/* Connectivity Status Card */}
        <div className="rounded-xl border border-slate-700/70 bg-[#122947] p-3">
          <div className="flex items-start gap-2.5">
            {isOnline ? (
              <Wifi className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            ) : (
              <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
            )}
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white">
                {isOnline ? 'Online Mode' : 'Offline Mode'}
              </p>
              <p className="mt-0.5 text-[10.5px] leading-snug text-slate-400">
                {isOnline
                  ? 'Connected to Liberia GoldTrace. Records sync in real time.'
                  : "You are working offline. Data will sync when you're back online."}
              </p>
            </div>
          </div>
        </div>

        {/* Active Role Box */}
        <div className="space-y-1.5">
          <p className="px-1 text-[10.5px] font-medium text-slate-400">
            Your Role
          </p>
          <div className="flex items-center justify-between rounded-lg border border-slate-700/70 bg-[#122947] px-3 py-2">
            <div className="flex min-w-0 items-center gap-2">
              <Landmark className="h-3.5 w-3.5 shrink-0 text-slate-300" />
              <span className="truncate text-xs font-medium text-white">
                {ROLE_LABELS[role]}
              </span>
            </div>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          </div>
        </div>

        {/* Logout Button */}
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-300 transition-colors hover:border-red-500/50 hover:bg-red-500/20 hover:text-white disabled:opacity-60"
        >
          {loggingOut ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Signing out...
            </>
          ) : (
            <>
              <LogOut className="h-3.5 w-3.5" />
              Log Out
            </>
          )}
        </button>

        {/* UNDP Mine-Tech UniPod Footer */}
        <div className="flex items-center gap-2.5 border-t border-slate-800 pt-3">
          <div className="flex h-11 w-9 shrink-0 flex-col items-center justify-center rounded bg-[#0468B1] text-[10px] font-bold leading-tight text-white shadow-xs">
            <span>UN</span>
            <span>DP</span>
          </div>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-[11.5px] font-semibold text-white">
              Mine-Tech UniPod
            </p>
            <p className="mt-0.5 text-[9.5px] leading-snug text-slate-400">
              Pan-African Exploration Technology Pre-Incubation Programme
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}