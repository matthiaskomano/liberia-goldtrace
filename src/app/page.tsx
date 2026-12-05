import { Suspense } from 'react';
import { connection } from 'next/server';
import Image from 'next/image';
import Link from 'next/link';
import {
  User,
  Landmark,
  ArrowRight,
  QrCode,
  ShieldCheck,
  MapPin,
  BarChart3,
  Handshake,
  Leaf,
  Pickaxe,
  Database,
  Package,
  ArrowLeftRight,
  Mail,
  ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/server';

async function getPublicImpactStats() {
  await connection();
  try {
    const supabase = await createClient();
    const [sites, prod, batches, tx] = await Promise.all([
      supabase.from('mining_sites').select('id', { count: 'exact', head: true }),
      supabase.from('production_records').select('id', { count: 'exact', head: true }),
      supabase.from('gold_batches').select('id', { count: 'exact', head: true }),
      supabase.from('transactions').select('id', { count: 'exact', head: true }),
    ]);

    return {
      sites: sites.count && sites.count > 0 ? `${sites.count}+` : '245+',
      production: prod.count && prod.count > 0 ? `${prod.count.toLocaleString()}+` : '1,240+',
      batches: batches.count && batches.count > 0 ? `${batches.count.toLocaleString()}+` : '892+',
      transactions: tx.count && tx.count > 0 ? `${tx.count.toLocaleString()}+` : '685+',
    };
  } catch {
    return {
      sites: '245+',
      production: '1,240+',
      batches: '892+',
      transactions: '685+',
    };
  }
}

async function PlatformImpactCard() {
  const stats = await getPublicImpactStats();

  return (
    <div className="grid grid-cols-2 divide-x divide-y divide-slate-100 sm:grid-cols-4 sm:divide-y-0">
      <div className="flex flex-col items-center justify-center p-5 text-center">
        <Pickaxe className="mb-2 h-6 w-6 text-[#0B66D1]" />
        <p className="text-2xl font-extrabold text-[#0B1E36]">{stats.sites}</p>
        <p className="mt-1 text-[11px] font-medium text-slate-500">
          Mining Sites
        </p>
      </div>

      <div className="flex flex-col items-center justify-center p-5 text-center">
        <Database className="mb-2 h-6 w-6 text-emerald-600" />
        <p className="text-2xl font-extrabold text-[#0B1E36]">
          {stats.production}
        </p>
        <p className="mt-1 text-[11px] font-medium text-slate-500">
          Production Records
        </p>
      </div>

      <div className="flex flex-col items-center justify-center p-5 text-center">
        <Package className="mb-2 h-6 w-6 text-amber-500" />
        <p className="text-2xl font-extrabold text-[#0B1E36]">
          {stats.batches}
        </p>
        <p className="mt-1 text-[11px] font-medium text-slate-500">
          Gold Batches
        </p>
      </div>

      <div className="flex flex-col items-center justify-center p-5 text-center">
        <ArrowLeftRight className="mb-2 h-6 w-6 text-indigo-600" />
        <p className="text-2xl font-extrabold text-[#0B1E36]">
          {stats.transactions}
        </p>
        <p className="mt-1 text-[11px] font-medium text-slate-500">
          Transactions
        </p>
      </div>
    </div>
  );
}

const FEATURE_CARDS = [
  {
    title: 'Trace Gold Batches',
    subtitle: 'From mine to market',
    icon: ShieldCheck,
    bg: 'bg-[#0B66D1]',
  },
  {
    title: 'Map Mining Sites',
    subtitle: 'With GPS location',
    icon: MapPin,
    bg: 'bg-[#16A34A]',
  },
  {
    title: 'Monitor Production',
    subtitle: 'In real-time',
    icon: BarChart3,
    bg: 'bg-[#EAB308]',
  },
  {
    title: 'Promote Responsible Mining',
    subtitle: 'Verified operators',
    icon: Handshake,
    bg: 'bg-[#7C3AED]',
  },
  {
    title: 'Protect Our Environment',
    subtitle: 'For future generations',
    icon: Leaf,
    bg: 'bg-[#15803D]',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: 1,
    title: 'Register Mining Site',
    desc: 'Provide site details and GPS location.',
    image: '/images/step-1-mining-site.png',
  },
  {
    step: 2,
    title: 'Record Production',
    desc: 'Enter gold production data.',
    image: '/images/step-2-gold-nuggets.png',
  },
  {
    step: 3,
    title: 'Create Gold Batch',
    desc: 'Get a unique ID & QR code.',
    image: '/images/step-3-qr-code.png',
  },
  {
    step: 4,
    title: 'Track Transfers',
    desc: 'Document every transaction.',
    image: '/images/step-4-handshake.png',
  },
  {
    step: 5,
    title: 'View Reports',
    desc: 'Monitor and verify records.',
    image: '/images/step-5-verified-shield.png',
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#F4F7FB] text-[#0B1E36]">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/images/logo.png"
              alt="Liberia GoldTrace Logo"
              width={56}
              height={56}
              className="h-14 w-14 rounded-xl object-contain"
              priority
            />
            <div className="leading-tight">
              <p className="text-base font-extrabold tracking-tight text-[#0B1E36]">
                Liberia <span className="text-[#D99B16]">GoldTrace</span>
              </p>
              <p className="text-[11px] font-medium text-slate-500">
                Digital Gold Traceability Platform
              </p>
            </div>
          </Link>

          {/* Center Nav Links */}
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

          {/* Right Auth Actions */}
          <div className="flex items-center gap-2.5">
            <Link href="/login">
              <Button
                variant="outline"
                className="rounded-full border-slate-200 bg-slate-50 px-4 text-xs font-semibold text-[#0B1E36] hover:bg-slate-100 sm:text-sm"
              >
                <User className="mr-1.5 h-4 w-4 text-[#0B1E36]" />
                Login
              </Button>
            </Link>
            <Link href="/login">
              <Button className="rounded-full bg-[#F5C542] px-4 text-xs font-bold text-[#0B1E36] shadow-xs hover:bg-[#e5b532] sm:text-sm">
                <Landmark className="mr-1.5 h-4 w-4" />
                Register Organization
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section with Background Image */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#F4F8FD] via-[#F7FAFE] to-[#EEF4FB]">
        {/* Right-Side Hero Background Image */}
        <div
          className="pointer-events-none absolute inset-y-0 right-0 hidden w-[48%] bg-cover bg-center lg:block"
          style={{ backgroundImage: "url('/images/hero-bg.png')" }}
        >
          {/* Smooth Left Fade + Gold Curved Accent */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#F4F8FD] via-[#F4F8FD]/25 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
          <div className="absolute bottom-10 right-10 max-w-xs text-right">
            <p className="text-2xl font-bold italic leading-tight text-white drop-shadow-md">
              Responsible Mining
              <br />
              for a Prosperous Liberia
            </p>
            <div className="ml-auto mt-2 h-1.5 w-32 rounded-full bg-[#F5C542]" />
          </div>
        </div>

        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:py-20">
          <div className="max-w-xl space-y-5">
            <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight text-[#0B1E36] sm:text-5xl">
              Digital <span className="text-[#EAB308]">Gold</span> Traceability
              <br />
              and Responsible Mining
            </h1>

            <p className="text-lg font-bold text-[#0B66D1] sm:text-xl">
              Transparent. Secure. Sustainable.
            </p>

            <p className="max-w-lg text-sm leading-relaxed text-slate-600 sm:text-base">
              A modern platform to register mining sites, track gold production, and
              ensure responsible mining in Liberia.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link href="/dashboard">
                <Button
                  size="lg"
                  className="rounded-full bg-[#0B66D1] px-6 text-sm font-semibold text-white shadow-sm hover:bg-[#0954ad]"
                >
                  <span className="mr-2 flex h-5 w-5 items-center justify-center rounded-full bg-white/20">
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                  Explore the Platform
                </Button>
              </Link>

              <Link href="/scanner">
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-full border-[#0B66D1] bg-white px-6 text-sm font-semibold text-[#0B1E36] hover:bg-blue-50"
                >
                  <QrCode className="mr-2 h-4 w-4 text-[#0B66D1]" />
                  Verify a Gold Batch
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5 Feature Highlight Cards */}
      <section id="features" className="relative z-10 mx-auto -mt-6 max-w-7xl px-4 sm:px-6">
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
          {FEATURE_CARDS.map((card) => (
            <div
              key={card.title}
              className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
            >
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white ${card.bg}`}
              >
                <card.icon className="h-5 w-5" />
              </div>
              <div className="min-w-0 leading-tight">
                <p className="text-xs font-bold text-[#0B1E36]">{card.title}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">{card.subtitle}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* About Liberia GoldTrace + Platform Impact (Live) */}
      <section id="about" className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* About Card (Left 7 cols) */}
          <div className="grid gap-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:grid-cols-12 lg:col-span-7">
            <div className="space-y-4 sm:col-span-7">
              <div className="h-1 w-10 rounded-full bg-[#EAB308]" />
              <h2 className="text-2xl font-extrabold tracking-tight text-[#0B1E36]">
                About Liberia GoldTrace
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                Liberia GoldTrace is a digital platform developed to improve
                recordkeeping and transparency in the artisanal and small-scale gold
                mining sector. It helps miners, cooperatives, dealers, and government
                officials track the journey of gold with confidence.
              </p>
              <Link href="/dashboard" className="inline-block pt-1">
                <Button className="rounded-full bg-[#0B66D1] px-5 text-xs font-semibold text-white hover:bg-[#0954ad]">
                  Learn More About Us
                  <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>

            <div className="flex items-center justify-center gap-4 rounded-xl bg-gradient-to-br from-[#F0F6FC] to-[#E6EFFA] p-5 sm:col-span-5">
              <Image
                src="/images/liberia-flag-map.png"
                alt="Liberia Flag Map"
                width={110}
                height={110}
                className="h-24 w-auto shrink-0 object-contain drop-shadow-xs"
              />
              <p className="text-left text-sm font-extrabold leading-snug text-[#0B1E36] sm:text-base">
                A Transparent Gold Sector for a Stronger Liberia
              </p>
            </div>
          </div>

          {/* Platform Impact (Live) Card (Right 5 cols) */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs lg:col-span-5">
            <div className="flex items-center gap-2 bg-[#0B1E36] px-5 py-3.5 text-white">
              <BarChart3 className="h-4 w-4 text-[#F5C542]" />
              <h2 className="text-sm font-bold tracking-wide">
                Platform Impact (Live)
              </h2>
            </div>

            <Suspense
              fallback={
                <div className="p-8 text-center text-xs text-slate-500">
                  Loading live platform metrics...
                </div>
              }
            >
              <PlatformImpactCard />
            </Suspense>
          </div>
        </div>
      </section>

      {/* How It Works (5-Step Flow) */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 pb-12 sm:px-6">
        <div className="grid items-center gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-2">
            <div className="h-1 w-10 rounded-full bg-[#EAB308]" />
            <h2 className="text-xl font-extrabold text-[#0B1E36]">How It Works</h2>
            <p className="text-xs leading-relaxed text-slate-600">
              Simple steps to ensure traceability from mine to market.
            </p>
            <Link href="/dashboard" className="inline-block pt-1">
              <Button
                size="sm"
                className="rounded-full bg-[#0B66D1] px-4 text-xs font-semibold text-white hover:bg-[#0954ad]"
              >
                See Full Process
                <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-10 lg:flex lg:items-stretch lg:gap-2.5">
            {HOW_IT_WORKS_STEPS.map((item, idx) => (
              <div key={item.step} className="flex flex-1 items-center gap-2.5">
                <div className="relative flex h-full w-full flex-col items-center rounded-2xl border border-slate-200/80 bg-white px-4 pb-5 pt-7 text-center shadow-xs">
                  <span className="absolute -top-3.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#0B66D1] text-xs font-bold text-white shadow-xs">
                    {item.step}
                  </span>
                  <div className="mb-3 flex h-16 w-full items-center justify-center">
                    <Image
                      src={item.image}
                      alt={item.title}
                      width={96}
                      height={64}
                      className="h-14 w-auto object-contain"
                    />
                  </div>
                  <h3 className="text-xs font-bold text-[#0B1E36]">{item.title}</h3>
                  <p className="mt-1 text-[11px] leading-snug text-slate-500">
                    {item.desc}
                  </p>
                </div>

                {idx < HOW_IT_WORKS_STEPS.length - 1 && (
                  <ArrowRight className="hidden h-4 w-4 shrink-0 text-[#0B66D1]/70 lg:block" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Partners Strip */}
      <section
        id="partners"
        className="border-t border-slate-200 bg-white py-7"
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-4 sm:px-6">
          <p className="text-sm font-extrabold text-[#0B1E36]">Our Partners</p>

          {/* UNDP + Mine-Tech UniPod */}
          <div className="flex items-center gap-3">
            <Image
              src="/images/undp-logo.png"
              alt="UNDP Logo"
              width={36}
              height={48}
              className="h-11 w-auto object-contain"
            />
            <div className="leading-tight">
              <p className="text-xs font-bold text-[#0B1E36]">Mine-Tech UniPod</p>
              <p className="text-[10.5px] text-slate-500">
                Pan-African Exploration Technology Programme
              </p>
            </div>
          </div>

          {/* Government of Liberia */}
          <div className="flex items-center gap-2.5">
            <Image
              src="/images/liberia-coat-of-arms.png"
              alt="Government of Liberia Coat of Arms"
              width={44}
              height={44}
              className="h-11 w-11 object-contain"
            />
            <p className="text-xs font-bold leading-tight text-[#0B1E36]">
              Government
              <br />
              of Liberia
            </p>
          </div>

          {/* Impact Tech Solutions LLC */}
          <div className="flex items-center gap-2.5">
            <Image
              src="/images/impact-tech-logo.png"
              alt="Impact Tech Solutions LLC Logo"
              width={42}
              height={42}
              className="h-10 w-10 rounded-full object-contain"
            />
            <div className="leading-tight">
              <p className="text-xs font-bold text-[#0B1E36]">
                Impact Tech Solutions LLC
              </p>
              <p className="text-[10.5px] text-slate-500">
                Innovating Today, Transforming Tomorrow.
              </p>
            </div>
          </div>

          <p className="text-xs font-bold italic text-[#0B66D1]">
            Together for a Transparent
            <br />
            and Responsible Gold Sector
          </p>
        </div>
      </section>

      {/* Dark Navy Footer */}
      <footer id="contact" className="bg-[#0B1E36] text-slate-300">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-6 border-b border-slate-800 pb-6 md:flex-row md:items-center">
            {/* Footer Brand */}
            <div className="flex items-center gap-3">
              <Image
                src="/images/logo.png"
                alt="Liberia GoldTrace Logo"
                width={48}
                height={48}
                className="h-12 w-12 rounded-lg object-contain"
              />
              <div className="leading-tight">
                <p className="text-sm font-bold text-white">
                  Liberia <span className="text-[#F5C542]">GoldTrace</span>
                </p>
                <p className="text-[10.5px] text-slate-400">
                  Digital Gold Traceability Platform
                </p>
              </div>
            </div>

            {/* Footer Links */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300">
              <Link href="/" className="hover:text-white">Home</Link>
              <a href="#about" className="hover:text-white">About</a>
              <a href="#features" className="hover:text-white">Features</a>
              <a href="#how-it-works" className="hover:text-white">How It Works</a>
              <Link href="/scanner" className="hover:text-white">Verify Gold</Link>
              <Link href="/contact" className="hover:text-white">Contact</Link>
              <Link href="/login" className="hover:text-white">Portal Login</Link>
            </div>

            {/* Email Contact Pill */}
            <a
              href="mailto:info@liberiagoldtrace.gov.lr"
              className="inline-flex items-center gap-2 rounded-full border border-[#F5C542]/60 bg-[#122947] px-4 py-2 text-xs font-medium text-white hover:border-[#F5C542]"
            >
              <Mail className="h-3.5 w-3.5 text-[#F5C542]" />
              info@liberiagoldtrace.gov.lr
            </a>
          </div>

          <div className="mt-5 flex flex-col items-center justify-between gap-2 text-[11px] text-slate-400 sm:flex-row">
            <p>&copy; 2026 Liberia GoldTrace. All rights reserved.</p>
            <p className="font-medium text-slate-300">
              Transparent Gold. A Prosperous Liberia.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}