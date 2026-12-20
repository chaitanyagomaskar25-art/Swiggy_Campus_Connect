import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, MapPin, Menu, Search, UtensilsCrossed, X } from 'lucide-react';
import { Button } from '../ui';
import { SWIGGY_PILLARS } from './landingData';

export default function LandingHero() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    navigate('/login');
  };

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-[#FC8019] via-[#F97316] to-[#EA580C] text-white">
      <div
        className="pointer-events-none absolute -left-24 top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-amber-300/20 blur-3xl"
        aria-hidden="true"
      />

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

      <section className="relative z-10 mx-auto max-w-5xl px-4 pb-12 pt-8 text-center sm:px-6 sm:pt-12 lg:pb-16">
        <h1 className="animate-fade-in-up text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl">
          Order campus food &amp; hostel pools.
          <span className="block text-orange-100">Discover it the smarter way!</span>
        </h1>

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
  );
}
