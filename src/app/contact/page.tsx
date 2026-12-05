'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  User,
  Landmark,
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  ChevronDown,
  ShieldCheck,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function ContactPage() {
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    organization: '',
    inquiryType: 'Organization Registration',
    message: '',
  });

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);

    // Simulated submission delay — can be wired to a Supabase table or email API
    await new Promise((resolve) => setTimeout(resolve, 600));

    setSubmitting(false);
    setSubmitted(true);
  }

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
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Home
            </Link>
            <Link
              href="/#about"
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              About
            </Link>
            <Link
              href="/#features"
              className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Features <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </Link>
            <Link
              href="/#how-it-works"
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              How It Works
            </Link>
            <Link
              href="/scanner"
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Verify Gold
            </Link>
            <Link
              href="/#partners"
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Partners
            </Link>
            <Link
              href="/contact"
              className="rounded-lg bg-[#0B66D1] px-3.5 py-1.5 text-sm font-semibold text-white"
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

      {/* Page Header Banner */}
      <section className="bg-[#0B1E36] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-2xl space-y-3">
            <div className="h-1 w-12 rounded-full bg-[#F5C542]" />
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Contact <span className="text-[#F5C542]">Liberia GoldTrace</span>
            </h1>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Reach out to our team for organization onboarding, mining site
              registration support, batch verification inquiries, or regulatory
              partnerships.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content: Contact Details + Inquiry Form */}
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left Column: Direct Contact Info */}
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
              <h2 className="text-lg font-extrabold text-[#0B1E36]">
                Official Support Channels
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Our support desk assists cooperatives, licensed dealers, field
                officers, and government regulators across all 15 counties.
              </p>

              <div className="mt-6 space-y-4">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0B66D1]">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#0B1E36]">Official Email</p>
                    <a
                      href="mailto:info@liberiagoldtrace.gov.lr"
                      className="text-sm font-medium text-[#0B66D1] hover:underline"
                    >
                      info@liberiagoldtrace.gov.lr
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#0B1E36]">Support Hotline</p>
                    <p className="text-sm font-medium text-slate-700">
                      +231 (0) 77 000 0000
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#0B1E36]">Headquarters</p>
                    <p className="text-sm text-slate-600">
                      Capitol Hill, Monrovia, Republic of Liberia
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#0B1E36]">Office Hours</p>
                    <p className="text-sm text-slate-600">
                      Monday – Friday, 8:00 AM – 5:00 PM (GMT)
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Onboarding Notice Card */}
            <div className="rounded-2xl border border-blue-100 bg-[#EEF5FF] p-5">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#0B66D1]" />
                <div className="space-y-1">
                  <p className="text-xs font-bold text-[#0B1E36]">
                    Account Provisioning &amp; Verification
                  </p>
                  <p className="text-xs leading-relaxed text-slate-600">
                    Mining cooperatives, licensed gold dealers, and government
                    inspectors require institutional verification before portal
                    credentials are issued.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8 lg:col-span-7">
            {submitted ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h2 className="text-xl font-extrabold text-[#0B1E36]">
                  Message Received
                </h2>
                <p className="mt-2 max-w-md text-sm text-slate-600">
                  Thank you, <span className="font-semibold">{formData.fullName}</span>.
                  Our Liberia GoldTrace support team has received your inquiry and will
                  respond to <span className="font-semibold">{formData.email}</span>{' '}
                  shortly.
                </p>
                <Button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setFormData({
                      fullName: '',
                      email: '',
                      organization: '',
                      inquiryType: 'Organization Registration',
                      message: '',
                    });
                  }}
                  className="mt-6 rounded-full bg-[#0B66D1] px-6 text-xs font-semibold text-white hover:bg-[#0954ad]"
                >
                  Send Another Message
                </Button>
              </div>
            ) : (
              <>
                <div className="mb-6">
                  <h2 className="text-xl font-extrabold text-[#0B1E36]">
                    Send Us a Message
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Fill out the form below and our team will get back to you within 1
                    business day.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="fullName" className="text-xs font-semibold">
                        Full Name *
                      </Label>
                      <Input
                        id="fullName"
                        name="fullName"
                        required
                        placeholder="e.g., John Doe"
                        value={formData.fullName}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="email" className="text-xs font-semibold">
                        Official Email *
                      </Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        required
                        placeholder="name@organization.lr"
                        value={formData.email}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="organization" className="text-xs font-semibold">
                        Organization / Cooperative
                      </Label>
                      <Input
                        id="organization"
                        name="organization"
                        placeholder="e.g., Bong County Miners Coop"
                        value={formData.organization}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="inquiryType" className="text-xs font-semibold">
                        Inquiry Type *
                      </Label>
                      <select
                        id="inquiryType"
                        name="inquiryType"
                        value={formData.inquiryType}
                        onChange={handleChange}
                        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                      >
                        <option value="Organization Registration">
                          Organization Registration
                        </option>
                        <option value="Technical Support">Technical Support</option>
                        <option value="Batch Verification Inquiry">
                          Batch Verification Inquiry
                        </option>
                        <option value="Government / Regulatory Partnership">
                          Government / Regulatory Partnership
                        </option>
                        <option value="General Inquiry">General Inquiry</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="message" className="text-xs font-semibold">
                      Message *
                    </Label>
                    <textarea
                      id="message"
                      name="message"
                      rows={5}
                      required
                      placeholder="Tell us how we can help..."
                      value={formData.message}
                      onChange={handleChange}
                      className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={submitting}
                    className="h-11 w-full rounded-full bg-[#0B66D1] text-sm font-semibold text-white hover:bg-[#0954ad] sm:w-auto sm:px-8"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="mr-2 h-4 w-4" />
                        Send Message
                      </>
                    )}
                  </Button>
                </form>
              </>
            )}
          </div>
        </div>
      </main>

      {/* Dark Navy Footer */}
      <footer className="bg-[#0B1E36] text-slate-300">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-6 border-b border-slate-800 pb-6 md:flex-row md:items-center">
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

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300">
              <Link href="/" className="hover:text-white">Home</Link>
              <Link href="/#about" className="hover:text-white">About</Link>
              <Link href="/#features" className="hover:text-white">Features</Link>
              <Link href="/#how-it-works" className="hover:text-white">How It Works</Link>
              <Link href="/scanner" className="hover:text-white">Verify Gold</Link>
              <Link href="/login" className="hover:text-white">Portal Login</Link>
            </div>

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