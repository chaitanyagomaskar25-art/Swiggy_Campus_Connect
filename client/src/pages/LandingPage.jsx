import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Star } from 'lucide-react';
import { Button } from '../components/ui';
import LandingHero from '../components/landing/LandingHero';
import LandingEcosystem from '../components/landing/LandingEcosystem';
import LandingFooter from '../components/landing/LandingFooter';
import { CATEGORY_STRIP, TOP_RESTAURANTS } from '../components/landing/landingData';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-[#0F172A]">
      <LandingHero />

      {/* Circular Category Strip */}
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

      {/* Top Campus Restaurants Grid */}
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

      <LandingEcosystem />
      <LandingFooter />
    </div>
  );
}
