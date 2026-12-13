'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, Menu, Search, User, LogOut, ChevronDown, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { AppRole, ROLE_LABELS } from '@/types/roles';
import { signOutAction } from '@/app/actions/auth';

interface TopbarProps {
  userName: string;
  userEmail: string;
  role: AppRole;
  onOpenMobileMenu: () => void;
}

export function Topbar({
  userName,
  userEmail,
  role,
  onOpenMobileMenu,
}: TopbarProps) {
  const router = useRouter();
  const searchRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;

    if (/^GTB-/i.test(q)) {
      router.push(`/scanner?code=${encodeURIComponent(q)}`);
    } else if (/^TX-/i.test(q)) {
      router.push(`/transactions?q=${encodeURIComponent(q)}`);
    } else {
      router.push(`/sites?q=${encodeURIComponent(q)}`);
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await signOutAction();
    } catch {
      setLoggingOut(false);
    }
  }

  const initials = userName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 lg:px-6">
      <div className="flex flex-1 items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={onOpenMobileMenu}
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5 text-slate-700" />
        </Button>

        <form
          onSubmit={handleSearchSubmit}
          className="relative hidden w-full max-w-md sm:block"
        >
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            ref={searchRef}
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search sites, batches, transactions..."
            className="h-9 rounded-lg border-slate-200 bg-slate-50 pl-9 pr-16 text-sm focus-visible:bg-white"
          />
          <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-slate-200 bg-white px-1.5 py-0.5 font-sans text-[10px] font-medium text-slate-500">
            Ctrl + K
          </kbd>
        </form>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5 text-slate-600" />
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                  3
                </span>
              </Button>
            }
          />
          <DropdownMenuContent align="end" className="w-72">
            <DropdownMenuLabel>Notifications</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="p-3 text-xs text-slate-500">
              Recent site reviews, batch verifications, and transaction confirmations appear here.
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User Profile */}
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="ghost" className="flex items-center gap-2.5 px-2">
                <Avatar className="h-8 w-8 bg-[#0B1E36] text-xs text-white">
                  <AvatarFallback className="bg-[#0B1E36] text-[#FACC15]">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden text-left md:block">
                  <p className="text-xs font-semibold text-slate-900">{userName}</p>
                  <p className="text-[11px] text-slate-500">{ROLE_LABELS[role]}</p>
                </div>
                <ChevronDown className="hidden h-4 w-4 text-slate-400 md:block" />
              </Button>
            }
          />
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <p className="text-sm font-medium">{userName}</p>
              <p className="text-xs font-normal text-slate-500">{userEmail}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <User className="mr-2 h-4 w-4" /> Profile Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              disabled={loggingOut}
              className="cursor-pointer text-red-600 focus:bg-red-50 focus:text-red-700"
              onClick={handleLogout}
            >
              {loggingOut ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Signing out...
                </>
              ) : (
                <>
                  <LogOut className="mr-2 h-4 w-4" /> Log Out
                </>
              )}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}