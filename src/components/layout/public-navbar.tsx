'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { User, Landmark, ChevronDown, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function PublicNavbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:h-20 sm:px-6">
        {/* Brand Logo */}
        <Link href="/" className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <Image
            src="/images/logo.png"
            alt="Liberia GoldTrace Logo"
            width={56}
            height={56}
            className="h-10 w-10 shrink-0 rounded-lg object-contain sm:h-14 sm:w-14 sm:rounded-xl"
            priority
          />
          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm font-extrabold tracking-tight text-[#0B1E36] sm:text-base">
              Liberia <span className="text-[#D99B16]">GoldTrace</span>
            </p>
            <p className="hidden truncate text-[11px] font-medium text-slate-500 sm:block">
              Digital Gold Traceability Platform
            </p>
          </div>
        </Link>

        {/* Desktop Center Nav Links */}
        <nav className="hidden items-center gap-1 lg:flex">
          <Link
            href="/"
            className="rounded-lg bg-[#0B66D1] px-3.5 py-1.5 text-sm font-semibold text-white"
          >
            Home
          </Link>
          <a
            href="#about"
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            About
          </a>
          <a
            href="#features"
            className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Features <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          </a>
          <a
            href="#how-it-works"
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            How It Works
          </a>
          <Link
            href="/scanner"
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Verify Gold
          </Link>
          <a
            href="#partners"
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Partners
          </a>
          <Link
            href="/contact"
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Contact
          </Link>
        </nav>

        {/* Right Actions: Compact on Mobile, Full on Desktop */}
        <div className="flex shrink-0 items-center gap-2">
          <Link href="/login">
            <Button
              variant="outline"
              size="sm"
              className="rounded-full border-slate-200 bg-slate-50 px-3.5 text-xs font-semibold text-[#0B1E36] hover:bg-slate-100 sm:h-9 sm:px-4 sm:text-sm"
            >
              <User className="mr-1.5 h-3.5 w-3.5 text-[#0B1E36] sm:h-4 sm:w-4" />
              Login
            </Button>
          </Link>

          <Link href="/contact" className="hidden sm:inline-flex">
            <Button className="rounded-full bg-[#F5C542] px-4 text-xs font-bold text-[#0B1E36] shadow-xs hover:bg-[#e5b532] sm:text-sm">
              <Landmark className="mr-1.5 h-4 w-4" />
              Register Organization
            </Button>
          </Link>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#0B1E36] hover:bg-slate-50 lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 shadow-lg lg:hidden">
          <nav className="flex flex-col space-y-1">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg bg-[#0B66D1] px-3 py-2 text-sm font-semibold text-white"
            >
              Home
            </Link>
            <a
              href="#about"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              About
            </a>
            <a
              href="#features"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              How It Works
            </a>
            <Link
              href="/scanner"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Verify Gold
            </Link>
            <a
              href="#partners"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Partners
            </a>
            <Link
              href="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Contact
            </Link>
          </nav>

          <div className="mt-4 border-t border-slate-100 pt-3 sm:hidden">
            <Link href="/contact" onClick={() => setMobileMenuOpen(false)}>
              <Button className="w-full rounded-full bg-[#F5C542] text-sm font-bold text-[#0B1E36] shadow-xs hover:bg-[#e5b532]">
                <Landmark className="mr-2 h-4 w-4" />
                Register Organization
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}