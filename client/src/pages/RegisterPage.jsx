import { useEffect, useState } from 'react';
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
  User,
  UtensilsCrossed,
} from 'lucide-react';
import { registerUser } from '../store/authSlice';
import * as authService from '../services/authService';
import { Badge, Button, Input, Select } from '../components/ui';
import { useToast } from '../hooks/useToast';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['STUDENT', 'RUNNER']),
  collegeId: z.string().min(1, 'Select your college'),
  hostelId: z.string().min(1, 'Select your hostel'),
  roomNumber: z.string().optional(),
  studentIdNumber: z.string().optional(),
});

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();
  const { loading } = useSelector((state) => state.auth);
  const [cities, setCities] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [hostels, setHostels] = useState([]);
  const [selectedCity, setSelectedCity] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');
  const [step, setStep] = useState(1);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    trigger,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      role: 'STUDENT',
      collegeId: '',
      hostelId: '',
      roomNumber: '',
      studentIdNumber: '',
    },
  });

  const selectedCollegeId = watch('collegeId');
  const selectedRole = watch('role');
  const passwordValue = watch('password') || '';

  const passwordStrength =
    passwordValue.length >= 10 && /[0-9]/.test(passwordValue) && /[A-Z]/.test(passwordValue)
      ? { label: 'Strong', color: 'bg-emerald-500', width: 'w-full', text: 'text-emerald-600' }
      : passwordValue.length >= 6
      ? { label: 'Good', color: 'bg-amber-500', width: 'w-2/3', text: 'text-amber-600' }
      : passwordValue.length > 0
      ? { label: 'Weak', color: 'bg-rose-500', width: 'w-1/3', text: 'text-rose-600' }
      : null;

  const handleNextStep = async () => {
    setFormError('');
    const valid = await trigger(['role', 'name', 'email', 'password']);
    if (valid) setStep(2);
  };

  useEffect(() => {
    Promise.all([authService.getCities(), authService.getCollegesByCity()])
      .then(async ([cityList, collegeList]) => {
        setCities(cityList || []);
        setColleges(collegeList || []);
        if (collegeList?.[0]?._id) {
          setValue('collegeId', collegeList[0]._id);
          const hostelList = await authService.getHostelsByCollege(collegeList[0]._id);
          setHostels(hostelList || []);
          if (hostelList?.[0]?._id) setValue('hostelId', hostelList[0]._id);
        }
      })
      .catch(() => {
        setFormError('Could not load cities & colleges. Ensure the backend server is running.');
      });
  }, [setValue]);

  const handleCityChange = async (city) => {
    setSelectedCity(city);
    try {
      const collegeList = await authService.getCollegesByCity(city);
      setColleges(collegeList || []);
      const nextCollege = collegeList?.[0];
      if (nextCollege) {
        setValue('collegeId', nextCollege._id);
        const hostelList = await authService.getHostelsByCollege(nextCollege._id);
        setHostels(hostelList || []);
        setValue('hostelId', hostelList?.[0]?._id || '');
      } else {
        setValue('collegeId', '');
        setHostels([]);
        setValue('hostelId', '');
      }
    } catch {
      setFormError('Failed to fetch colleges for selected city.');
    }
  };

  const handleCollegeChange = async (collegeId) => {
    setValue('collegeId', collegeId);
    if (!collegeId) {
      setHostels([]);
      setValue('hostelId', '');
      return;
    }
    try {
      const hostelList = await authService.getHostelsByCollege(collegeId);
      setHostels(hostelList || []);
      setValue('hostelId', hostelList?.[0]?._id || '');
    } catch {
      setFormError('Failed to fetch hostels for selected college.');
    }
  };

  const onSubmit = async (values) => {
    setFormError('');
    const res = await dispatch(registerUser(values));
    if (registerUser.fulfilled.match(res)) {
      toast.success('Account Created', 'Please complete college verification.');
      navigate(values.role === 'RUNNER' ? '/runner' : '/', { replace: true });
    } else {
      const msg = res.payload || 'Could not create account';
      setFormError(msg);
      toast.error('Registration Failed', msg);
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
      <div className="relative z-10 overflow-hidden border-b border-white/10 bg-[#0B1120]/75 px-6 py-10 text-white backdrop-blur-xl lg:col-span-5 lg:flex lg:flex-col lg:justify-between lg:border-b-0 lg:border-r lg:px-10 lg:py-12">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#FF5200]/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-emerald-500/15 blur-3xl" />

        <div className="relative">
          <Link to="/" className="group inline-flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FF5200] text-white shadow-lg shadow-[#FF5200]/30 transition-transform duration-200 group-hover:scale-105">
              <UtensilsCrossed className="h-6 w-6" />
            </span>
            <div>
              <p className="text-lg font-extrabold tracking-tight text-white">
                Swiggy <span className="text-[#FF5200]">Campus Connect</span>
              </p>
              <p className="text-xs text-slate-300">Student &amp; Campus Runner Onboarding</p>
            </div>
          </Link>

          <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-[#FF5200]/35 bg-[#FF5200]/15 px-3 py-1 text-[11px] font-bold text-orange-200">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            8 Swiggy Service Campuses Live
          </div>

          <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            Join your <span className="text-[#FF5200]">campus food network.</span>
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
            Order smarter with Anti-Crave filters, split hostel delivery fees down to ₹0 with
            Campus Pools, or earn per drop as a verified Campus Runner.
          </p>

          {/* Structured Benefit Highlight Cards */}
          <div className="mt-7 hidden space-y-3 lg:block">
            <div className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-xs transition-colors hover:border-[#FF5200]/40 hover:bg-white/10">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-bold text-white">Verified Campus Safety</p>
                <p className="text-xs text-slate-300">
                  College ID approval keeps hostel pools, rooms &amp; deliveries trusted.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-xs transition-colors hover:border-[#FF5200]/40 hover:bg-white/10">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FF5200]/20 text-orange-300">
                <Bike className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-bold text-white">Earn ₹15–₹20 Per Drop</p>
                <p className="text-xs text-slate-300">
                  Flexible gate-to-hostel runs with 2-stage OTP &amp; instant trip payouts.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-xs transition-colors hover:border-[#FF5200]/40 hover:bg-white/10">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">
                <GraduationCap className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-bold text-white">Built for Hostel Life</p>
                <p className="text-xs text-slate-300">
                  Swiggy Money wallet, Razorpay Test Mode &amp; DelayShield SLA protection.
                </p>
              </div>
            </div>
          </div>

          {/* Appetizing Mini Dish Strip */}
          <div className="mt-7 hidden items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3 backdrop-blur-xs lg:flex">
            <div className="flex -space-x-2.5">
              <img
                src="/images/dish-khichdi.jpg"
                alt="Dal Khichdi"
                className="h-10 w-10 rounded-full object-cover ring-2 ring-[#0B1120]"
              />
              <img
                src="/images/dish-paneer.jpg"
                alt="Paneer Tikka"
                className="h-10 w-10 rounded-full object-cover ring-2 ring-[#0B1120]"
              />
              <img
                src="/images/dish-biryani.jpg"
                alt="Handi Biryani"
                className="h-10 w-10 rounded-full object-cover ring-2 ring-[#0B1120]"
              />
            </div>
            <div className="text-xs leading-tight">
              <p className="font-extrabold text-white">4.8 ★ Student Rated Kitchens</p>
              <p className="text-[11px] text-slate-300">
                Verified Anti-Crave ingredient transparency
              </p>
            </div>
          </div>
        </div>

        <p className="relative mt-6 hidden border-t border-white/10 pt-4 text-[11px] text-slate-400 lg:block">
          Protected with bcrypt (12 salt rounds), 15m JWT &amp; HTTP-only refresh rotation
        </p>
      </div>

      {/* Right Registration Form */}
      <div className="relative z-10 flex items-center justify-center px-4 py-10 sm:px-8 lg:col-span-7">
        <div className="w-full max-w-lg space-y-6 animate-fade-in-up">
          <div>
            <Badge variant="orange" dot>
              Create Account
            </Badge>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-white drop-shadow-sm sm:text-3xl">
              Join Swiggy Campus Connect
            </h1>
            <p className="mt-1 text-sm text-slate-200 drop-shadow-xs">
              Choose your role and link your college &amp; hostel
            </p>
          </div>

          <div className="overflow-hidden rounded-3xl border border-white/25 bg-white/95 shadow-2xl shadow-black/30 backdrop-blur-xl">
            <div className="h-1.5 w-full bg-gradient-to-r from-[#FC8019] via-amber-400 to-emerald-500" />
            <div className="p-6 sm:p-8">
            {/* Interactive Auth Mode Switcher */}
            <div className="mb-5 grid grid-cols-2 rounded-full bg-slate-100 p-1 text-xs font-bold">
              <Link
                to="/login"
                className="rounded-full py-2 text-center text-slate-600 transition-colors hover:text-[#FC8019]"
              >
                Sign In
              </Link>
              <span className="rounded-full bg-[#0F172A] py-2 text-center text-white shadow-sm">
                Create Account
              </span>
            </div>

            {/* Interactive 2-Step Indicator */}
            <div className="mb-5 flex items-center gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className={`flex flex-1 items-center gap-2 rounded-2xl border px-3 py-2 text-left text-xs font-bold transition-all ${
                  step === 1
                    ? 'border-[#FC8019] bg-orange-50/70 text-[#C25705]'
                    : 'border-emerald-200 bg-emerald-50/60 text-emerald-700'
                }`}
              >
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-extrabold text-white ${
                    step === 1 ? 'bg-[#FC8019]' : 'bg-emerald-600'
                  }`}
                >
                  {step === 1 ? '1' : '✓'}
                </span>
                Account &amp; Role
              </button>
              <div className="h-px w-4 bg-slate-300" />
              <div
                className={`flex flex-1 items-center gap-2 rounded-2xl border px-3 py-2 text-left text-xs font-bold transition-all ${
                  step === 2
                    ? 'border-[#FC8019] bg-orange-50/70 text-[#C25705]'
                    : 'border-slate-200 bg-slate-50 text-slate-400'
                }`}
              >
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-extrabold ${
                    step === 2 ? 'bg-[#FC8019] text-white' : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  2
                </span>
                Campus &amp; Hostel
              </div>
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
              {step === 1 && (
                <div className="animate-fade-in-up space-y-4">
                  <div>
                    <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600">
                      Select Your Role
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setValue('role', 'STUDENT')}
                        className={`flex items-center gap-2.5 rounded-2xl border p-3 text-left transition-all active:scale-[0.98] ${
                          selectedRole === 'STUDENT'
                            ? 'border-[#FC8019] bg-orange-50/70 ring-2 ring-[#FC8019]/20'
                            : 'border-slate-200 bg-white hover:border-orange-200'
                        }`}
                      >
                        <GraduationCap
                          className={`h-5 w-5 ${
                            selectedRole === 'STUDENT' ? 'text-[#FC8019]' : 'text-slate-400'
                          }`}
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-900">Student</p>
                          <p className="text-[11px] text-slate-500">Order &amp; pool</p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setValue('role', 'RUNNER')}
                        className={`flex items-center gap-2.5 rounded-2xl border p-3 text-left transition-all active:scale-[0.98] ${
                          selectedRole === 'RUNNER'
                            ? 'border-[#FC8019] bg-orange-50/70 ring-2 ring-[#FC8019]/20'
                            : 'border-slate-200 bg-white hover:border-orange-200'
                        }`}
                      >
                        <Bike
                          className={`h-5 w-5 ${
                            selectedRole === 'RUNNER' ? 'text-[#FC8019]' : 'text-slate-400'
                          }`}
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-900">Campus Runner</p>
                          <p className="text-[11px] text-slate-500">Deliver &amp; earn</p>
                        </div>
                      </button>
                    </div>
                  </div>

                  <Input
                    label="Full Name"
                    leftIcon={User}
                    placeholder="Aarav Sharma"
                    error={errors.name?.message}
                    {...register('name')}
                  />

                  <Input
                    label="Campus Email"
                    type="email"
                    leftIcon={Mail}
                    placeholder="name@campus.edu"
                    error={errors.email?.message}
                    {...register('email')}
                  />

                  <div>
                    <div className="relative">
                      <Input
                        label="Password"
                        type={showPassword ? 'text' : 'password'}
                        leftIcon={Lock}
                        placeholder="Minimum 6 characters"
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
                    {passwordStrength && (
                      <div className="mt-2 space-y-1">
                        <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${passwordStrength.color} ${passwordStrength.width}`}
                          />
                        </div>
                        <p className={`text-[11px] font-bold ${passwordStrength.text}`}>
                          Password strength: {passwordStrength.label}
                        </p>
                      </div>
                    )}
                  </div>

                  <Button
                    type="button"
                    size="lg"
                    className="w-full"
                    rightIcon={ArrowRight}
                    onClick={handleNextStep}
                  >
                    Continue to Campus &amp; Hostel
                  </Button>
                </div>
              )}

              {step === 2 && (
                <div className="animate-fade-in-up space-y-4">
                  <div className="flex items-center justify-between gap-3 rounded-2xl border border-orange-200/70 bg-gradient-to-r from-orange-50/80 to-amber-50/50 px-3.5 py-2.5 text-xs">
                    <div className="min-w-0">
                      <p className="truncate font-extrabold text-slate-900">
                        {watch('name') || 'New Member'}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">{watch('email')}</p>
                    </div>
                    <Badge variant={selectedRole === 'RUNNER' ? 'emerald' : 'orange'}>
                      {selectedRole}
                    </Badge>
                  </div>

                  <Select
                    label="Swiggy Service City"
                    value={selectedCity}
                    onChange={(e) => handleCityChange(e.target.value)}
                  >
                    <option value="">All Swiggy Cities ({cities.length})</option>
                    {cities.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </Select>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Select
                      label="College"
                      error={errors.collegeId?.message}
                      {...register('collegeId', {
                        onChange: (e) => handleCollegeChange(e.target.value),
                      })}
                    >
                      <option value="">Select college</option>
                      {colleges.map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.name} ({c.city})
                        </option>
                      ))}
                    </Select>
                    <Select label="Hostel" error={errors.hostelId?.message} {...register('hostelId')}>
                      <option value="">Select hostel</option>
                      {hostels.map((h) => (
                        <option key={h._id} value={h._id}>
                          {h.name}
                        </option>
                      ))}
                    </Select>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input label="Room Number" placeholder="204" {...register('roomNumber')} />
                    {selectedRole === 'RUNNER' && (
                      <Input
                        label="Student ID Number"
                        placeholder="IITD-2024-001"
                        {...register('studentIdNumber')}
                      />
                    )}
                  </div>

                  <div className="flex gap-2.5 pt-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="lg"
                      onClick={() => setStep(1)}
                    >
                      Back
                    </Button>
                    <Button
                      type="submit"
                      size="lg"
                      className="flex-1"
                      loading={loading}
                      rightIcon={ArrowRight}
                    >
                      Create Account
                    </Button>
                  </div>
                </div>
              )}
            </form>
            </div>
          </div>

          <p className="text-center text-sm text-slate-200 drop-shadow-xs">
            Already registered?{' '}
            <Link to="/login" className="font-bold text-[#FC8019] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
