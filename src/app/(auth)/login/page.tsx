'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Loader2,
  AlertCircle,
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  Landmark,
  Info,
  ShieldCheck,
  Scale,
  TrendingUp,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { AppRole, ROLE_DEFAULT_ROUTE } from '@/types/roles';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(values: LoginFormValues) {
    setLoading(true);
    setErrorMsg(null);

    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    });

    if (error || !data.user) {
      setErrorMsg('Invalid email or password. Please try again.');
      setLoading(false);
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role, is_active')
      .eq('id', data.user.id)
      .single();

    if (profileError || !profile) {
      await supabase.auth.signOut();
      setErrorMsg('Account profile not found. Contact your system administrator.');
      setLoading(false);
      return;
    }

    if (!profile.is_active) {
      await supabase.auth.signOut();
      setErrorMsg('Your account has been deactivated. Contact your administrator.');
      setLoading(false);
      return;
    }

    const destination = ROLE_DEFAULT_ROUTE[profile.role as AppRole] ?? '/dashboard';
    router.push(destination);
    router.refresh();
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#F4F7FB] lg:h-screen lg:flex-row lg:overflow-hidden">
      {/* Left Brand Panel (No Background Image) */}
      <aside className="relative hidden flex-col justify-between bg-[#0B1E36] p-10 text-white lg:flex lg:w-[46%]">
        {/* Subtle Gold Accent Bar */}
        <div className="absolute inset-y-0 right-0 w-1.5 bg-gradient-to-b from-[#F5C542] via-[#D99B16] to-[#0B66D1]" />

        {/* Top Brand */}
        <Link href="/" className="flex items-center gap-3.5">
          <Image
            src="/images/logo.png"
            alt="Liberia GoldTrace Logo"
            width={56}
            height={56}
            className="h-14 w-14 rounded-xl bg-white/10 p-1 object-contain"
            priority
          />
          <div className="leading-tight">
            <p className="text-xl font-extrabold tracking-tight text-white">
              LIBERIA <span className="text-[#F5C542]">GOLDTRACE</span>
            </p>
            <p className="text-xs text-slate-300">
              Digital Gold Traceability Platform
            </p>
          </div>
        </Link>

        {/* Center Message & Value Props */}
        <div className="space-y-6">
          <div className="space-y-2.5">
            <span className="inline-block rounded-full border border-[#F5C542]/40 bg-[#F5C542]/10 px-3 py-1 text-[11px] font-semibold text-[#F5C542]">
              Official Regulatory &amp; Operator Portal
            </span>
            <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-white">
              Transparent Gold.
              <br />
              <span className="text-[#F5C542]">A Prosperous Liberia.</span>
            </h2>
            <p className="max-w-md text-sm leading-relaxed text-slate-300">
              Secure digital recordkeeping from artisanal mining sites to licensed
              dealers with QR batch tracking and immutable audit logs.
            </p>
          </div>

          <div className="space-y-3.5 pt-2">
            <div className="flex items-center gap-3.5 rounded-xl border border-white/10 bg-white/5 p-3.5">
              <ShieldCheck className="h-6 w-6 shrink-0 text-[#F5C542]" />
              <div>
                <p className="text-xs font-bold text-white">Trace Every Batch</p>
                <p className="text-[11px] text-slate-300">
                  Unique QR identifiers and full custody timelines.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 rounded-xl border border-white/10 bg-white/5 p-3.5">
              <Scale className="h-6 w-6 shrink-0 text-[#F5C542]" />
              <div>
                <p className="text-xs font-bold text-white">Promote Responsible Mining</p>
                <p className="text-[11px] text-slate-300">
                  Verified mining sites, cooperatives, and licensed dealers.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 rounded-xl border border-white/10 bg-white/5 p-3.5">
              <TrendingUp className="h-6 w-6 shrink-0 text-[#F5C542]" />
              <div>
                <p className="text-xs font-bold text-white">
                  Build a Transparent Gold Supply Chain
                </p>
                <p className="text-[11px] text-slate-300">
                  Real-time production oversight and offline-first field sync.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="flex items-center justify-between border-t border-white/10 pt-4 text-[11px] text-slate-400">
          <span>&copy; {new Date().getFullYear()} Liberia GoldTrace</span>
          <span>UNDP Mine-Tech UniPod</span>
        </div>
      </aside>

      {/* Right Login Form Panel */}
      <main className="flex flex-1 items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-[420px] rounded-2xl border border-slate-200/80 bg-white p-6 shadow-lg sm:p-8">
          {/* Logo & Greeting */}
          <div className="flex flex-col items-center text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#E5A91B] bg-white p-2 shadow-xs">
              <Image
                src="/images/logo.png"
                alt="Liberia GoldTrace"
                width={64}
                height={64}
                className="h-14 w-14 object-contain"
                priority
              />
            </div>

            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#0B1E36]">
              Welcome Back!
            </h1>
            <p className="mt-0.5 text-xs font-medium text-slate-500">
              Sign in to your Liberia GoldTrace account
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-3.5">
            {errorMsg && (
              <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Official Email */}
            <div className="space-y-1">
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0B1E36]/75" />
                <Input
                  id="email"
                  type="email"
                  placeholder="Official Email Address"
                  autoComplete="email"
                  className="h-10 rounded-lg border-slate-200 bg-white pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-[#0B66D1] focus-visible:ring-[#0B66D1]/20"
                  {...register('email')}
                />
              </div>
              {errors.email && (
                <p className="text-xs text-red-600">{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-1">
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0B1E36]/75" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Password"
                  autoComplete="current-password"
                  className="h-10 rounded-lg border-slate-200 bg-white pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-[#0B66D1] focus-visible:ring-[#0B66D1]/20"
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-600">{errors.password.message}</p>
              )}
            </div>

            {/* Remember Me + Forgot Password */}
            <div className="flex items-center justify-between text-xs">
              <label className="flex cursor-pointer items-center gap-2 text-slate-600">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-slate-300 text-[#0B1E36] focus:ring-[#0B66D1]"
                />
                <span>Remember me</span>
              </label>
              <Link
                href="/forgot-password"
                className="font-semibold text-[#0B66D1] hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            {/* Primary Sign In Button */}
            <Button
              type="submit"
              disabled={loading}
              className="h-10 w-full rounded-lg bg-[#0B1E36] text-sm font-semibold text-white shadow-sm hover:bg-[#132e52]"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <LogIn className="mr-2 h-4 w-4" />
                  Sign In
                </>
              )}
            </Button>

            {/* OR Divider */}
            <div className="relative py-0.5">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-[10.5px] font-medium uppercase">
                <span className="bg-white px-3 text-slate-400">OR</span>
              </div>
            </div>

            {/* Government Account Button */}
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                const emailInput = document.getElementById('email') as HTMLInputElement | null;
                emailInput?.focus();
              }}
              className="h-10 w-full rounded-lg border-slate-200 bg-white text-xs font-semibold text-[#0B1E36] hover:bg-slate-50"
            >
              <Landmark className="mr-2 h-4 w-4 text-[#0B1E36]" />
              Sign in with Government Account
            </Button>

            {/* Authorized Personnel Info Box */}
            <div className="flex items-start gap-2 rounded-xl border border-blue-100 bg-[#EEF5FF] p-3 text-[11px] leading-snug text-[#0B1E36]/85">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0B66D1]" />
              <p>
                Authorized personnel only. Accounts are provisioned by your organization
                or system administrator.
              </p>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}