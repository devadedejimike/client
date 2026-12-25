import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShieldCheck, Mail, Lock, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractError } from '../lib/api';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { FullSpinner } from '../components/ui/Spinner';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type FormData = z.infer<typeof schema>;

export function LoginPage() {
  const { login, user, loading } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname;

  useEffect(() => {
    if (user) {
      navigate(user.role === 'admin' ? from ?? '/admin/dashboard' : from ?? '/dashboard', { replace: true });
    }
  }, [user, from, navigate]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    try {
      await login(data.email, data.password);
      notify('Login successful', 'success');
    } catch (err) {
      notify(extractError(err), 'error');
    }
  };

  if (loading) return <FullSpinner label="Loading…" />;

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* Left: brand panel */}
      <div className="relative hidden flex-1 flex-col justify-between overflow-hidden bg-slate-900 p-12 text-white lg:flex">
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: 'radial-gradient(circle at 20% 20%, #38bdf8 0, transparent 40%), radial-gradient(circle at 80% 60%, #10b981 0, transparent 35%)',
        }} />
        <div className="relative flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 backdrop-blur">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-semibold">SecureTransfer</p>
            <p className="text-xs text-white/60">Encrypted File Transfer System</p>
          </div>
        </div>
        <div className="relative max-w-md">
          <h2 className="text-3xl font-semibold leading-tight">
            Transfer files with cryptographic certainty.
          </h2>
          <p className="mt-4 text-white/70">
            AES-256 encryption, SHA-256 integrity verification, and an immutable private blockchain ledger -
            purpose-built for verifiable, tamper-evident file delivery.
          </p>
          <div className="mt-8 space-y-3">
            {[
              { t: 'AES-256-CBC encryption', d: 'Every file encrypted at rest with a server-side key.' },
              { t: 'SHA-256 integrity check', d: 'Hashes recomputed on download; mismatches are blocked.' },
              { t: 'Private blockchain ledger', d: 'Each transfer mined into a proof-of-work block.' },
            ].map((f) => (
              <div key={f.t} className="flex gap-3">
                <div className="mt-1 h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <div>
                  <p className="text-sm font-medium">{f.t}</p>
                  <p className="text-xs text-white/60">{f.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <p className="relative text-xs text-white/40">SecureTransfer · Encrypted File Transfer System</p>
      </div>

      {/* Right: form */}
      <div className="flex flex-1 items-center justify-center bg-slate-50 px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <p className="text-base font-semibold text-slate-900">SecureTransfer</p>
            </div>
          </div>
          <h1 className="text-2xl font-semibold text-slate-900">Sign in</h1>
          <p className="mt-1.5 text-sm text-slate-500">Enter your credentials to access your workspace.</p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4">
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              icon={<Mail className="h-4 w-4" />}
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              icon={<Lock className="h-4 w-4" />}
              error={errors.password?.message}
              {...register('password')}
            />
            <Button type="submit" loading={isSubmitting} className="w-full" icon={isSubmitting ? undefined : ArrowRight}>
              Sign in
            </Button>
          </form>

          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Demo credentials</p>
            <div className="mt-2 space-y-1.5 text-xs text-slate-600">
              <p><span className="font-medium text-slate-700">Admin:</span> admin@securetransfer.local / Admin@12345</p>
              <p><span className="font-medium text-slate-700">User:</span> user@securetransfer.local / User@12345</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
