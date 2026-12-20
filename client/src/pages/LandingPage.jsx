import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bike,
  CheckCircle2,
  Clock,
  CreditCard,
  HeartHandshake,
  LayoutDashboard,
  MapPin,
  Menu,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { Button } from '../components/ui';

const CATEGORY_STRIP = [
  { label: 'Dal Khichdi', image: '/images/dish-khichdi.jpg' },
  { label: 'Paneer Tikka', image: '/images/dish-paneer.jpg' },
  { label: 'Masala Dosa', image: '/images/dish-dosa.jpg' },
  { label: 'Handi Biryani', image: '/images/dish-biryani.jpg' },
  { label: 'Campus Feast', image: '/images/hero-feast.jpg' },
  { label: 'Exam Light', image: '/images/dish-khichdi.jpg' },
];

const SWIGGY_PILLARS = [
  {
    title: 'ANTI-CRAVE',
    subtitle: 'FILTER BY EXCLUSIONS',
    offer: 'VERIFIED MENUS',
    to: '/login',
    image: '/images/dish-khichdi.jpg',
    icon: Sparkles,
  },
  {
    title: 'CRAVE-MATCH',
    subtitle: 'GROUP FOOD SWIPING',
    offer: '60% CONSENSUS',
    to: '/login',
    image: '/images/dish-paneer.jpg',
    icon: HeartHandshake,
  },
  {
    title: 'CAMPUS POOLS',
    subtitle: '15-MIN HOSTEL ORDERS',
    offer: '₹0 DELIVERY FEE',
    to: '/login',
    image: '/images/dish-biryani.jpg',
    icon: Users,
  },
];

const TOP_RESTAURANTS = [
  {
    id: 'bowl',
    name: 'Bowl & Balance',
    cuisine: 'North Indian · Khichdi · Healthy Bowls',
    rating: '4.8',
    time: '20–25 mins',
    offer: 'NO DEEP-FRIED · NO MAIDA',
    image: '/images/dish-khichdi.jpg',
    location: 'Main Gate Zone',
  },
  {
    id: 'tandoor',
    name: 'Tandoor Junction',
    cuisine: 'North Indian · Char-Grilled · Kebabs',
    rating: '4.7',
    time: '22–28 mins',
    offer: 'HIGH PROTEIN SPECIALS',
    image: '/images/dish-paneer.jpg',
    location: 'North Campus',
  },
  {
    id: 'dakshin',
    name: 'Dakshin Express',
    cuisine: 'South Indian · Dosa · Filter Coffee',
    rating: '4.9',
    time: '15–20 mins',
    offer: 'QUICK BETWEEN CLASSES',
    image: '/images/dish-dosa.jpg',
    location: 'Academic Block',
  },
  {
    id: 'nizam',
    name: "Nizam's Campus Kitchen",
    cuisine: 'Hyderabadi · Biryani · Late-Night',
    rating: '4.8',
    time: '25–30 mins',
    offer: '₹0 FEE ON ₹500+ POOL',
    image: '/images/dish-biryani.jpg',
    location: 'Hostel Avenue',
  },
];

const PROJECT_PILLARS = [
  {
    step: '01',
    id: 'anti-crave',
    label: 'Anti-Crave Engine',
    tagline: 'Elimination-first food discovery',
    icon: Sparkles,
    description:
      'Filter out deep-fried, heavy gravy, extra spicy, or maida dishes with deterministic MongoDB ingredient checks and mood presets.',
    bullets: [
      '4 exclusion filters + maxPrice & maxTotalTimeMins',
      'Exam Night Light, Month-End Budget & Late-Night presets',
      'Strict Verified Only mode + custom saved presets',
    ],
  },
  {
    step: '02',
    id: 'crave-match',
    label: 'Crave-Match Rooms',
    tagline: 'Real-time Socket.IO group swiping',
    icon: HeartHandshake,
    description:
      'Create a room with up to 10 hostel friends, swipe Like / Super-Like / Dislike live, and let 60% consensus or a top-3 tie-breaker decide.',
    bullets: [
      'Live participant progress & swipe sync via Socket.IO',
      'Individual item confirmation & quantity control',
      'Fair per-participant payment splitting',
    ],
  },
  {
    step: '03',
    id: 'campus-pools',
    label: '15-Min Campus Pools',
    tagline: 'Hostel group ordering that drops fees to ₹0',
    icon: Users,
    description:
      'Start or join an active hostel pool with a server-controlled 15-minute countdown. As more hostelmates join, external delivery fees drop automatically.',
    bullets: [
      '₹299+ with 3+ participants → 50% off external delivery',
      '₹500+ with 4+ participants or 3+ rooms → ₹0 external delivery',
      'Atomic MongoDB checkout & 3-min payment window',
    ],
  },
  {
    step: '04',
    id: 'runners',
    label: 'Campus Runners',
    tagline: 'Verified student last-mile delivery',
    icon: Bike,
    description:
      'Admin-approved student runners claim gate-to-hostel handoffs atomically, verify two independent 4-digit OTPs, and earn configurable trip payouts.',
    bullets: [
      'Gate Handover OTP + Student Delivery OTP verification',
      'Atomic task claiming prevents double-assignment',
      'Live earnings dashboard & trip history',
    ],
  },
  {
    step: '05',
    id: 'delayshield',
    label: 'DelayShield SLA',
    tagline: 'Automated delay tracking & compensation',
    icon: ShieldCheck,
    description:
      'A background SLA monitor checks active orders every 60 seconds, updates coarse zone labels without exposing GPS/phones, and handles claims.',
    bullets: [
      '15–29 min verified delay → ₹30 auto-resolved coupon',
      '30+ min delay → delivery fee refund + ₹40 review',
      'Cloudinary photo evidence & duplicate-claim guard',
    ],
  },
  {
    step: '06',
    id: 'payments-admin',
    label: 'Payments & Admin Ops',
    tagline: 'Razorpay Test Mode, Simulator & Pilot Analytics',
    icon: CreditCard,
    description:
      'End-to-end checkout via Swiggy Money or Razorpay Test Mode HMAC verification, paired with an Admin Command Center and live order simulator.',
    bullets: [
      'Solo, Crave-Match & Campus Pool order lifecycle',
      'College ID & Runner verification approvals',
      'Campus fee rules, Anti-Crave CRUD & Pilot KPIs',
    ],
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activePillarId, setActivePillarId] = useState(PROJECT_PILLARS[0].id);
  const [poolFriends, setPoolFriends] = useState(4);
  const [poolSubtotal, setPoolSubtotal] = useState(520);

  const activePillar =
    PROJECT_PILLARS.find((p) => p.id === activePillarId) || PROJECT_PILLARS[0];
  const ActivePillarIcon = activePillar.icon;

  const estimatedFee =
    poolSubtotal >= 500 && poolFriends >= 4
      ? 0
      : poolSubtotal >= 299 && poolFriends >= 3
      ? 20
      : 40;

  const handleSearch = (e) => {
    e.preventDefault();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-white text-[#0F172A]">
      {/* Swiggy-Orange Hero + Header Band */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#FC8019] via-[#F97316] to-[#EA580C] text-white">
        {/* Subtle decorative circles */}
        <div
          className="pointer-events-none absolute -left-24 top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-amber-300/20 blur-3xl"
          aria-hidden="true"
        />

        {/* Clean Swiggy Header */}
        <header className="relative z-30 mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="group flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#FC8019] shadow-lg transition-transform duration-200 group-hover:scale-105">
              <UtensilsCrossed className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <span className="block text-lg font-extrabold tracking-tight text-white">
                Swiggy
              </span>
              <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-orange-100">
                Campus Connect
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-bold text-white/95 md:flex">
            <a href="#categories" className="transition-opacity hover:opacity-80">
              Categories
            </a>
            <a href="#restaurants" className="transition-opacity hover:opacity-80">
              Campus Kitchens
            </a>
            <a href="#ecosystem" className="transition-opacity hover:opacity-80">
              How It Works
            </a>
            <Link to="/login" className="transition-opacity hover:opacity-80">
              Partner as Runner
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link to="/login" className="hidden sm:inline-block">
              <button
                type="button"
                className="rounded-xl border border-white/40 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-white/15"
              >
                Sign In
              </button>
            </Link>
            <Link to="/register" className="hidden sm:inline-block">
              <button
                type="button"
                className="rounded-xl bg-[#0F172A] px-5 py-2 text-sm font-bold text-white shadow-lg transition-transform hover:scale-[1.02] hover:bg-slate-800"
              >
                Create Student Account
              </button>
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Toggle menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-white md:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </header>

        {mobileMenuOpen && (
          <div className="relative z-30 mx-4 mb-4 rounded-2xl bg-white p-4 text-slate-900 shadow-2xl md:hidden">
            <div className="flex flex-col gap-1 text-sm font-bold">
              <a href="#categories" onClick={() => setMobileMenuOpen(false)} className="rounded-xl px-3 py-2 hover:bg-orange-50 hover:text-[#FC8019]">
                Categories
              </a>
              <a href="#restaurants" onClick={() => setMobileMenuOpen(false)} className="rounded-xl px-3 py-2 hover:bg-orange-50 hover:text-[#FC8019]">
                Campus Kitchens
              </a>
              <a href="#ecosystem" onClick={() => setMobileMenuOpen(false)} className="rounded-xl px-3 py-2 hover:bg-orange-50 hover:text-[#FC8019]">
                How It Works
              </a>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
              <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="outline" size="sm" className="w-full">
                  Sign In
                </Button>
              </Link>
              <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="dark" size="sm" className="w-full">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        )}

        {/* Center Swiggy Hero Copy & Dual Search Bar */}
        <section className="relative z-10 mx-auto max-w-5xl px-4 pb-12 pt-8 text-center sm:px-6 sm:pt-12 lg:pb-16">
          <h1 className="animate-fade-in-up text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl">
            Order campus food &amp; hostel pools.
            <span className="block text-orange-100">Discover it the smarter way!</span>
          </h1>

          {/* Swiggy-Style Dual Input Search Bar */}
          <form
            onSubmit={handleSearch}
            className="animate-fade-in-up stagger-1 mx-auto mt-8 flex max-w-3xl flex-col gap-3 rounded-2xl bg-white p-2.5 shadow-2xl sm:flex-row sm:items-center sm:rounded-2xl"
          >
            <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-4 py-3 text-left text-sm font-semibold text-slate-700 sm:w-56 sm:shrink-0">
              <MapPin className="h-4 w-4 shrink-0 text-[#FC8019]" />
              <span className="truncate">IIT Delhi · Main Gate</span>
            </div>

            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search for restaurant, dish or Anti-Crave filter..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl py-3 pl-10 pr-4 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="rounded-xl bg-[#0F172A] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-slate-800 sm:shrink-0"
            >
              Explore
            </button>
          </form>

          {/* Iconic 3-Card Swiggy Feature Strip (Food / Instamart / Dineout style) */}
          <div className="animate-fade-in-up stagger-2 mt-10 grid gap-5 text-left md:grid-cols-3">
            {SWIGGY_PILLARS.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.title}
                  to={card.to}
                  className="group relative overflow-hidden rounded-[1.75rem] bg-white p-5 text-slate-900 shadow-xl transition-all duration-300 hover:-translate-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
                        {card.title}
                      </h2>
                      <p className="mt-0.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                        {card.subtitle}
                      </p>
                      <span className="mt-3 inline-block rounded-full bg-orange-50 px-3 py-1 text-[11px] font-extrabold text-[#FC8019]">
                        {card.offer}
                      </span>
                    </div>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FC8019] text-white shadow-md transition-transform group-hover:scale-110">
                      <Icon className="h-5 w-5" />
                    </span>
                  </div>
                  <div className="mt-4 flex items-end justify-between">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-white transition-colors group-hover:bg-[#FC8019]">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                    <img
                      src={card.image}
                      alt={card.title}
                      className="h-20 w-24 rounded-2xl object-cover shadow-md transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>

      {/* Swiggy-Style "What's on your mind?" Circular Category Strip */}
      <section id="categories" className="scroll-mt-24 mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            What&apos;s on your mind?
          </h2>
          <Link to="/login" className="text-xs font-bold text-[#FC8019] hover:underline">
            View full menu →
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-3 gap-6 sm:grid-cols-6">
          {CATEGORY_STRIP.map((cat) => (
            <Link
              key={cat.label}
              to="/login"
              className="group flex flex-col items-center text-center"
            >
              <div className="aspect-square w-24 overflow-hidden rounded-full bg-slate-100 shadow-md ring-2 ring-transparent transition-all duration-300 group-hover:-translate-y-1 group-hover:ring-[#FC8019] sm:w-28">
                <img
                  src={cat.image}
                  alt={cat.label}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>
              <span className="mt-3 text-sm font-bold text-slate-800 group-hover:text-[#FC8019]">
                {cat.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Swiggy-Style Top Campus Restaurants Grid */}
      <section
        id="restaurants"
        className="scroll-mt-24 border-y border-slate-100 bg-slate-50/60 py-14"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Top campus restaurants near you
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Real kitchens backed by MongoDB menus &amp; verified Anti-Crave metadata
              </p>
            </div>
            <Link to="/login">
              <Button variant="outline" size="sm" rightIcon={ArrowRight}>
                Explore All Kitchens
              </Button>
            </Link>
          </div>

          <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {TOP_RESTAURANTS.map((rest) => (
              <Link key={rest.id} to="/login" className="group block">
                <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-slate-200 shadow-sm transition-all duration-300 group-hover:scale-[0.98]">
                  <img
                    src={rest.image}
                    alt={rest.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-3 text-xs font-extrabold uppercase tracking-wide text-white drop-shadow-sm">
                    {rest.offer}
                  </span>
                </div>

                <div className="mt-3 px-0.5">
                  <h3 className="truncate text-base font-extrabold text-slate-900 group-hover:text-[#FC8019]">
                    {rest.name}
                  </h3>
                  <div className="mt-1 flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-emerald-600 text-white">
                      <Star className="h-2.5 w-2.5 fill-white" />
                    </span>
                    <span>{rest.rating}</span>
                    <span className="text-slate-400">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3 text-[#FC8019]" />
                      {rest.time}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-slate-500">{rest.cuisine}</p>
                  <p className="text-[11px] font-medium text-slate-400">{rest.location}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Ecosystem Section (6 Connected Modules + Pool Fee Simulator) */}
      <section id="ecosystem" className="scroll-mt-24 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#FC8019]">
            Inside Swiggy Campus Connect
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Six connected systems built for campus life
          </h2>
        </div>

        <div className="mt-10 grid items-start gap-10 lg:grid-cols-12">
          <div className="space-y-1 border-l-2 border-slate-200 pl-4 lg:col-span-5">
            {PROJECT_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              const isActive = pillar.id === activePillar.id;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => setActivePillarId(pillar.id)}
                  className={`group flex w-full items-center gap-3.5 rounded-2xl px-4 py-3 text-left transition-all ${
                    isActive
                      ? 'bg-orange-50 text-slate-900'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                      isActive ? 'bg-[#FC8019] text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {pillar.step}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-extrabold">{pillar.label}</p>
                    <p className="truncate text-xs text-slate-500">{pillar.tagline}</p>
                  </div>
                  <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#FC8019]' : 'text-slate-400'}`} />
                </button>
              );
            })}
          </div>

          <div
            key={activePillar.id}
            className="animate-fade-in-up rounded-3xl bg-[#0F172A] p-7 text-white shadow-2xl sm:p-10 lg:col-span-7"
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold text-orange-300">
              <ActivePillarIcon className="h-3.5 w-3.5 text-[#FC8019]" />
              Module {activePillar.step}
            </span>
            <h3 className="mt-4 text-2xl font-extrabold sm:text-3xl">{activePillar.label}</h3>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300 sm:text-base">
              {activePillar.description}
            </p>
            <div className="mt-6 space-y-2.5 border-t border-white/10 pt-5">
              {activePillar.bullets.map((b) => (
                <div key={b} className="flex items-start gap-2.5 text-sm text-slate-200">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{b}</span>
                </div>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/login">
                <Button variant="primary" rightIcon={ArrowRight}>
                  Try {activePillar.label}
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="darkOutline">Register Free</Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Vibrant Pool Calculator Banner */}
        <div className="mt-14 grid items-center gap-8 rounded-3xl bg-gradient-to-r from-[#FC8019] to-[#EA580C] p-6 text-white shadow-xl sm:p-8 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-5">
            <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
              Live Pool Calculator
            </span>
            <h3 className="text-2xl font-extrabold">
              Watch Campus Pools drop delivery fees to ₹0
            </h3>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-bold">
                  <span>Hostelmates Joined</span>
                  <span>{poolFriends} students</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={8}
                  value={poolFriends}
                  onChange={(e) => setPoolFriends(Number(e.target.value))}
                  className="mt-2 w-full accent-white"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold">
                  <span>Combined Pool Subtotal</span>
                  <span>₹{poolSubtotal}</span>
                </div>
                <input
                  type="range"
                  min={150}
                  max={900}
                  step={50}
                  value={poolSubtotal}
                  onChange={(e) => setPoolSubtotal(Number(e.target.value))}
                  className="mt-2 w-full accent-white"
                />
              </div>
            </div>
            <div className="flex flex-col justify-center rounded-2xl bg-[#0F172A] p-5 text-white">
              <p className="text-xs font-semibold text-slate-400">External Delivery Fee</p>
              <p
                className={`mt-1 text-3xl font-extrabold ${
                  estimatedFee === 0 ? 'text-emerald-400' : 'text-amber-300'
                }`}
              >
                {estimatedFee === 0 ? 'FREE (₹0)' : `₹${estimatedFee}`}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Three Portals Strip */}
      <section className="border-t border-slate-100 bg-slate-50 py-14">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-3 lg:px-8">
          <div className="border-t-2 border-[#FC8019] pt-5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#FC8019]">
              Student Portal
            </p>
            <h3 className="mt-1 text-xl font-extrabold text-slate-900">Order &amp; Pool</h3>
            <Link to="/login" className="mt-4 inline-block">
              <Button size="sm" rightIcon={ArrowRight}>
                Student Login
              </Button>
            </Link>
          </div>
          <div className="border-t-2 border-emerald-600 pt-5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
              Campus Runner
            </p>
            <h3 className="mt-1 text-xl font-extrabold text-slate-900">Deliver &amp; Earn</h3>
            <Link to="/login" className="mt-4 inline-block">
              <Button size="sm" variant="emerald" rightIcon={ArrowRight}>
                Runner Login
              </Button>
            </Link>
          </div>
          <div className="border-t-2 border-slate-900 pt-5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
              Admin Ops Console
            </p>
            <h3 className="mt-1 text-xl font-extrabold text-slate-900">Operate &amp; Simulate</h3>
            <Link to="/login" className="mt-4 inline-block">
              <Button size="sm" variant="dark" leftIcon={LayoutDashboard}>
                Admin Login
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Modern Swiggy-Style Footer */}
      <footer className="bg-[#0F172A] text-slate-300">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FC8019] text-white">
                  <UtensilsCrossed className="h-5 w-5" />
                </span>
                <span className="text-base font-extrabold text-white">
                  Swiggy <span className="text-[#FC8019]">Campus Connect</span>
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-400">
                Modular MERN + Socket.IO food ecosystem built for hostels, campus kitchens, student
                runners, and operations admins.
              </p>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white">Features</h4>
              <ul className="mt-3 space-y-2 text-xs text-slate-400">
                <li><a href="#ecosystem" className="hover:text-[#FC8019]">Anti-Crave Engine</a></li>
                <li><a href="#ecosystem" className="hover:text-[#FC8019]">Crave-Match Rooms</a></li>
                <li><a href="#ecosystem" className="hover:text-[#FC8019]">Campus Pools</a></li>
                <li><a href="#ecosystem" className="hover:text-[#FC8019]">DelayShield SLA</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white">Portals</h4>
              <ul className="mt-3 space-y-2 text-xs text-slate-400">
                <li><Link to="/login" className="hover:text-[#FC8019]">Student Portal</Link></li>
                <li><Link to="/login" className="hover:text-[#FC8019]">Campus Runner</Link></li>
                <li><Link to="/login" className="hover:text-[#FC8019]">Admin Console</Link></li>
                <li><Link to="/register" className="hover:text-[#FC8019]">Create Account</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white">Tech Stack</h4>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {['React + Vite', 'Tailwind CSS', 'Node + Express', 'MongoDB', 'Socket.IO', 'Razorpay Test'].map(
                  (t) => (
                    <span
                      key={t}
                      className="rounded-full border border-slate-700 bg-slate-800/70 px-2.5 py-1 text-[11px] text-slate-300"
                    >
                      {t}
                    </span>
                  )
                )}
              </div>
            </div>
          </div>
          <div className="mt-10 border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
            © {new Date().getFullYear()} Swiggy Campus Connect. Built for Indian Campuses.
          </div>
        </div>
      </footer>
    </div>
  );
}
