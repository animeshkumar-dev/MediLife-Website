import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { MediLifeFullLogo } from '@/components/shared/Brand';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { DEMO_ACCOUNTS } from '@/data/demoData';
import type { UserRole } from '@/types';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginForm = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { login, loginDemoRole, mode } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [showPwd, setShowPwd] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const redirectForRole = (role: UserRole) => {
    const stateFrom = (location.state as { from?: string } | null)?.from;
    if (stateFrom && stateFrom.startsWith(role === 'admin' ? '/admin' : `/${role}`)) {
      navigate(stateFrom, { replace: true });
      return;
    }
    navigate(role === 'admin' ? '/admin' : `/${role}`, { replace: true });
  };

  const onSubmit = async (values: LoginForm) => {
    setServerError(null);
    const res = await login(values.email, values.password);
    if (!res.ok || !res.user) {
      setServerError(res.error || 'Unable to sign in.');
      return;
    }
    toast.success(`Welcome back, ${res.user.fullName}`);
    redirectForRole(res.user.role);
  };

  const handleQuickDemo = async (role: UserRole) => {
    setServerError(null);
    const acct = DEMO_ACCOUNTS[role];
    setValue('email', acct.email);
    setValue('password', acct.password);
    const user = await loginDemoRole(role);
    if (user) {
      toast.success(`Signed in as ${acct.label}`, user.fullName);
      redirectForRole(user.role);
    }
  };

  return (
    <div className="py-12 lg:py-16">
      <div className="container max-w-5xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl border border-[#DCE7E9] bg-white p-5 flex items-center justify-center shadow-card">
              <MediLifeFullLogo className="max-h-40 w-auto" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0E6A79]">
                Secure Portal Access
              </p>
              <h1 className="mt-2 font-display text-3xl font-bold text-[#122628]">
                Sign in to MediLife
              </h1>
              <p className="mt-2 text-sm text-[#445B5E] leading-relaxed">
                Access your patient health workspace, doctor consultation queue, NGO financial aid desk, or administrator console.
              </p>
            </div>

            <div className="rounded-xl border border-[#D3E1E4] bg-white p-4 space-y-2.5 text-xs text-[#445B5E]">
              <div className="flex items-center gap-2 font-semibold text-[#122628]">
                <ShieldCheck className="h-4 w-4 text-[#0E6A79]" />
                Role-Based Access Protection
              </div>
              <p className="leading-relaxed">
                Each account only accesses records authorized for its assigned role. Unverified doctors do not appear in public search until approved.
              </p>
            </div>

            {mode === 'demo' && (
              <div className="rounded-xl border border-[#BCDCE1] bg-[#EFF7F8] p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0B3F2B]">
                  <Lock className="h-3.5 w-3.5" />
                  Hackathon Demo Accounts (Sample Mode)
                </div>
                <p className="text-[11px] text-[#3E5B5E]">
                  Password for all demo accounts: <code className="rounded bg-white px-1.5 py-0.5 font-semibold border border-[#C9D8DB]">DemoUser@2026</code>
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {(['patient', 'doctor', 'ngo', 'admin'] as UserRole[]).map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => handleQuickDemo(role)}
                      className="rounded-lg border border-[#BCDCE1] bg-white px-3 py-2 text-left text-xs hover:border-[#0E6A79] hover:bg-[#F6FAFB] transition-colors"
                    >
                      <span className="font-semibold text-[#122628] block">
                        {DEMO_ACCOUNTS[role].label}
                      </span>
                      <span className="text-[10px] text-[#667D80] truncate block">
                        {DEMO_ACCOUNTS[role].name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            <Card>
              <CardContent className="p-6 sm:p-8">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  {serverError && (
                    <div className="flex items-start gap-2.5 rounded-lg border border-[#F3C2C7] bg-[#FDECEC] p-3 text-sm text-[#A91F2E]">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{serverError}</span>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <Label htmlFor="login-email">Email Address</Label>
                    <Input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      {...register('email')}
                    />
                    {errors.email && (
                      <p className="text-xs text-[#DC3545]">{errors.email.message}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="login-password">Password</Label>
                      <Link
                        to="/forgot-password"
                        className="text-xs font-medium text-[#0E6A79] hover:underline"
                      >
                        Forgot password?
                      </Link>
                    </div>
                    <div className="relative">
                      <Input
                        id="login-password"
                        type={showPwd ? 'text' : 'password'}
                        autoComplete="current-password"
                        placeholder="Enter your password"
                        className="pr-10"
                        {...register('password')}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPwd((v) => !v)}
                        className="absolute right-3 top-2.5 text-[#667D80] hover:text-[#122628]"
                        aria-label={showPwd ? 'Hide password' : 'Show password'}
                      >
                        {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="text-xs text-[#DC3545]">{errors.password.message}</p>
                    )}
                  </div>

                  <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
                    {isSubmitting ? 'Signing in…' : 'Sign In'}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </form>

                <p className="mt-6 text-center text-sm text-[#445B5E]">
                  New to MediLife?{' '}
                  <Link to="/register" className="font-semibold text-[#0E6A79] hover:underline">
                    Create an account
                  </Link>
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
