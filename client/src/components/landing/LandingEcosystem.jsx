import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Button } from '../ui';
import { PROJECT_PILLARS } from './landingData';

export default function LandingEcosystem() {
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

  return (
    <section
      id="ecosystem"
      className="scroll-mt-24 border-b border-white/15 bg-slate-950/55 text-white backdrop-blur-xs"
    >
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-orange-300">
          Inside Swiggy Campus Connect
        </p>
        <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Six connected systems built for campus life
        </h2>
      </div>

      <div className="mt-10 grid items-start gap-10 lg:grid-cols-12">
        <div className="space-y-1 border-l-2 border-white/20 pl-4 lg:col-span-5">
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
                    ? 'bg-white/15 text-white'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                    isActive ? 'bg-[#FC8019] text-white' : 'bg-white/10 text-slate-200'
                  }`}
                >
                  {pillar.step}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-extrabold">{pillar.label}</p>
                  <p className="truncate text-xs text-slate-300">{pillar.tagline}</p>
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
      </div>
    </section>
  );
}
