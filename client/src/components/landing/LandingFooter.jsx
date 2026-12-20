import { Link } from 'react-router-dom';
import { ArrowRight, LayoutDashboard, UtensilsCrossed } from 'lucide-react';
import { Button } from '../ui';

const TECH_STACK = [
  'React + Vite',
  'Tailwind CSS',
  'Node + Express',
  'MongoDB',
  'Socket.IO',
  'Razorpay Test',
];

export default function LandingFooter() {
  return (
    <>
      <section className="border-t border-white/15 bg-slate-950/55 py-14 text-white backdrop-blur-xs">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-3 lg:px-8">
          <div className="border-t-2 border-[#FC8019] pt-5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-orange-300">
              Student Portal
            </p>
            <h3 className="mt-1 text-xl font-extrabold text-white">Order &amp; Pool</h3>
            <Link to="/login" className="mt-4 inline-block">
              <Button size="sm" rightIcon={ArrowRight}>
                Student Login
              </Button>
            </Link>
          </div>
          <div className="border-t-2 border-emerald-500 pt-5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
              Campus Runner
            </p>
            <h3 className="mt-1 text-xl font-extrabold text-white">Deliver &amp; Earn</h3>
            <Link to="/login" className="mt-4 inline-block">
              <Button size="sm" variant="emerald" rightIcon={ArrowRight}>
                Runner Login
              </Button>
            </Link>
          </div>
          <div className="border-t-2 border-white/40 pt-5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
              Admin Ops Console
            </p>
            <h3 className="mt-1 text-xl font-extrabold text-white">Operate &amp; Simulate</h3>
            <Link to="/login" className="mt-4 inline-block">
              <Button size="sm" variant="darkOutline" leftIcon={LayoutDashboard}>
                Admin Login
              </Button>
            </Link>
          </div>
        </div>
      </section>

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
                {TECH_STACK.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-slate-700 bg-slate-800/70 px-2.5 py-1 text-[11px] text-slate-300"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-10 border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
            © {new Date().getFullYear()} Swiggy Campus Connect. Built for Indian Campuses.
          </div>
        </div>
      </footer>
    </>
  );
}
