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
    <div className="relative overflow-hidden text-white">
      <div
        className="pointer-events-none absolute inset-0 bg-slate-950/55 backdrop-blur-xs"
        aria-hidden="true"
      />

      <header className="fixed inset-x-0 top-0 z-40 border-b border-slate-200/80 bg-white shadow-xs">
        <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="group flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FC8019] to-[#EA580C] text-white shadow-md shadow-orange-500/25 transition-transform duration-200 group-hover:scale-105">
              <UtensilsCrossed className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <span className="block text-lg font-extrabold tracking-tight text-[#0F172A]">
                Swiggy
              </span>
              <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#FC8019]">
                Campus Connect
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 rounded-full border border-slate-200/80 bg-slate-100 p-1 text-xs font-bold text-slate-700 md:flex">
            <a
              href="#categories"
              className="rounded-full px-4 py-2 transition-all hover:bg-white hover:text-[#FC8019] hover:shadow-xs"
            >
              Categories
            </a>
            <a
              href="#restaurants"
              className="rounded-full px-4 py-2 transition-all hover:bg-white hover:text-[#FC8019] hover:shadow-xs"
            >
              Campus Kitchens
            </a>
            <a
              href="#ecosystem"
              className="rounded-full px-4 py-2 transition-all hover:bg-white hover:text-[#FC8019] hover:shadow-xs"
            >
              How It Works
            </a>
            <Link
              to="/login"
              className="rounded-full px-4 py-2 transition-all hover:bg-white hover:text-[#FC8019] hover:shadow-xs"
            >
              Partner as Runner
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link to="/login" className="hidden sm:inline-block">
              <button
                type="button"
                className="rounded-full px-4 py-2 text-xs font-bold text-slate-800 transition-colors hover:bg-slate-900/5 hover:text-[#FC8019]"
              >
                Sign In
              </button>
            </Link>
            <Link to="/register" className="hidden sm:inline-block">
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-slate-900/15 transition-all hover:-translate-y-0.5 hover:bg-[#FC8019] hover:shadow-orange-500/25"
              >
                Create Account
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Toggle menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0F172A] shadow-xs md:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="fixed inset-x-4 top-20 z-40 rounded-2xl border border-slate-200 bg-white/95 p-4 text-slate-900 shadow-2xl backdrop-blur-md md:hidden">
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

      <section className="relative z-10 mx-auto max-w-5xl px-4 pb-12 pt-28 text-center sm:px-6 sm:pt-32 lg:pb-16">
        <h1 className="animate-fade-in-up text-4xl font-extrabold leading-[1.1] tracking-tight text-white drop-shadow-md sm:text-5xl lg:text-6xl">
          Order campus food &amp; hostel pools.
          <span className="block text-orange-300">Discover it the smarter way!</span>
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
