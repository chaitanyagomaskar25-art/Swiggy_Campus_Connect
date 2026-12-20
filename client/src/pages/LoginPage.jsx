import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bike,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import { loginUser } from '../store/authSlice';
import { Badge, Button, Input } from '../components/ui';
import { useToast } from '../hooks/useToast';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const ROLE_HOME = {
  STUDENT: '/',
  RUNNER: '/runner',
  ADMIN: '/admin',
};

const DEMO_ACCOUNTS = [
  { label: 'Verified Student', role: 'STUDENT', email: 'student@campus.edu', icon: GraduationCap, tint: 'bg-emerald-50 text-emerald-600' },
  { label: 'Unverified Student', role: 'PENDING ID', email: 'student2@campus.edu', icon: ShieldAlert, tint: 'bg-amber-50 text-amber-600' },
  { label: 'Campus Runner', role: 'RUNNER', email: 'runner@campus.edu', icon: Bike, tint: 'bg-orange-50 text-[#FC8019]' },
  { label: 'Admin', role: 'OPS ADMIN', email: 'admin@swiggy.com', icon: ShieldCheck, tint: 'bg-slate-100 text-slate-700' },
];

const HIGHLIGHTS = [
  { icon: Sparkles, title: 'Anti-Crave', desc: 'Elimination-first filtering with verified ingredients' },
  { icon: Users, title: 'Crave-Match & Pools', desc: 'Real-time group swiping & ₹0 delivery tiers' },
  { icon: Bike, title: 'Campus Runners', desc: 'OTP-verified hostel doorstep delivery' },
  { icon: ShieldCheck, title: 'DelayShield', desc: 'Automated SLA monitoring & instant protection' },
];

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();
  const { loading } = useSelector((state) => state.auth);
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');
  const [selectedDemo, setSelectedDemo] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values) => {
    setFormError('');
    const res = await dispatch(loginUser(values));
    if (loginUser.fulfilled.match(res)) {
      const role = String(res.payload.user?.role || 'STUDENT').toUpperCase();
      toast.success('Welcome back!', `Signed in as ${res.payload.user.name}`);
      navigate(ROLE_HOME[role] || '/', { replace: true });
    } else {
      const msg = res.payload || 'Invalid credentials';
      setFormError(msg);
      toast.error('Login Failed', msg);
    }
  };

  return (
    <div className="relative isolate min-h-screen bg-[#0B1120] lg:grid lg:grid-cols-12">
      {/* Shared Full-Screen Food Background */}
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        <div
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=2070&q=85'), url('/images/hero-feast.jpg')",
            backgroundSize: 'cover',
            backgroundPosition: 'center center',
            backgroundRepeat: 'no-repeat',
          }}
          className="absolute inset-0 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0B1120]/75 via-[#0B1120]/60 to-[#0B1120]/75" />
      </div>

      {/* Left Brand Showcase */}
      <div className="relative z-10 overflow-hidden border-b border-white/10 bg-[#0B1120]/70 px-6 py-10 text-white backdrop-blur-xl lg:col-span-5 lg:flex lg:flex-col lg:justify-between lg:border-b-0 lg:border-r lg:px-12 lg:py-14">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#FC8019]/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />

        <div className="relative">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FC8019] text-white shadow-lg shadow-orange-500/30">
              <UtensilsCrossed className="h-6 w-6" />
            </span>
            <div>
              <p className="text-lg font-extrabold tracking-tight">
                Swiggy <span className="text-[#FC8019]">Campus Connect</span>
              </p>
              <p className="text-xs text-slate-400">IIT Delhi · BITS Pilani Ecosystem</p>
            </div>
          </div>

          <h2 className="mt-8 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            From midnight cravings to <span className="text-[#FC8019]">hostel doorstep.</span>
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
            Sign in to discover verified campus meals, match dishes with friends in real time, pool
            delivery fees down to ₹0, and track every gate handoff.
          </p>
        </div>

        <div className="relative mt-8 hidden space-y-3 lg:block">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-3.5 backdrop-blur-xs"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FC8019]/15 text-[#FC8019]">
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-bold text-white">{item.title}</p>
                  <p className="text-xs text-slate-400">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        <p className="relative mt-8 hidden text-xs text-slate-500 lg:block">
          Secured with 15-min JWT &amp; HTTP-only 7-day refresh rotation
        </p>
      </div>

      {/* Right Sign-In Form */}
      <div className="relative z-10 flex items-center justify-center px-4 py-10 sm:px-8 lg:col-span-7">
        <div className="w-full max-w-md space-y-6 animate-fade-in-up">
          <div>
            <Badge variant="orange" dot>
              Campus Sign In
            </Badge>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-white drop-shadow-sm sm:text-3xl">
              Sign in to Swiggy Campus Connect
            </h1>
            <p className="mt-1 text-sm text-slate-200 drop-shadow-xs">
              Enter your campus credentials or pick a demo role below
            </p>
          </div>

          <div className="overflow-hidden rounded-3xl border border-white/25 bg-white/95 shadow-2xl shadow-black/30 backdrop-blur-xl">
            <div className="h-1.5 w-full bg-gradient-to-r from-[#FC8019] via-amber-400 to-emerald-500" />
            <div className="p-6 sm:p-8">
            {/* Interactive Auth Mode Switcher */}
            <div className="mb-6 grid grid-cols-2 rounded-full bg-slate-100 p-1 text-xs font-bold">
              <span className="rounded-full bg-[#0F172A] py-2 text-center text-white shadow-sm">
                Sign In
              </span>
              <Link
                to="/register"
                className="rounded-full py-2 text-center text-slate-600 transition-colors hover:text-[#FC8019]"
              >
                Create Account
              </Link>
            </div>

            {formError && (
              <div
                role="alert"
                className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
              >
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input
                label="Campus Email"
                type="email"
                leftIcon={Mail}
                placeholder="student@campus.edu"
                error={errors.email?.message}
                {...register('email')}
              />

              <div className="relative">
                <Input
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  leftIcon={Lock}
                  placeholder="••••••••"
                  error={errors.password?.message}
                  className="pr-10"
                  {...register('password')}
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-[34px] rounded-lg p-1 text-slate-400 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              <Button type="submit" size="lg" className="w-full" loading={loading} rightIcon={ArrowRight}>
                Sign In
              </Button>
            </form>

            <div className="mt-6 border-t border-slate-100 pt-5">
              <div className="mb-2.5 flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Quick Fill Demo Accounts
                </p>
                {selectedDemo && (
                  <span className="text-[10px] font-bold text-emerald-600">
                    Filled · Ready to Sign In
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {DEMO_ACCOUNTS.map((acc) => {
                  const Icon = acc.icon;
                  const isSelected = selectedDemo === acc.email;
                  return (
                    <button
                      key={acc.email}
                      type="button"
                      onClick={() => {
                        setFormError('');
                        setSelectedDemo(acc.email);
                        setValue('email', acc.email, { shouldValidate: true });
                        setValue('password', 'Password123!', { shouldValidate: true });
                      }}
                      className={`group flex items-center gap-2.5 rounded-2xl border p-2.5 text-left transition-all duration-200 active:scale-[0.98] ${
                        isSelected
                          ? 'border-[#FC8019] bg-orange-50/80 ring-2 ring-[#FC8019]/20'
                          : 'border-slate-200/80 bg-slate-50/80 hover:-translate-y-0.5 hover:border-[#FC8019] hover:bg-orange-50/40'
                      }`}
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${acc.tint}`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-extrabold text-slate-900 group-hover:text-[#FC8019]">
                          {acc.label}
                        </span>
                        <span className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                          {acc.role}
                        </span>
                      </div>
                      {isSelected && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FC8019]" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 flex items-center justify-center gap-1.5 rounded-xl bg-slate-50 py-2 text-[11px] font-medium text-slate-500">
                <Lock className="h-3.5 w-3.5 text-emerald-600" />
                Protected by 15m JWT &amp; HTTP-only refresh rotation
              </div>
            </div>
            </div>
          </div>

          <p className="text-center text-sm text-slate-200 drop-shadow-xs">
            New to campus?{' '}
            <Link to="/register" className="font-bold text-[#FC8019] hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
