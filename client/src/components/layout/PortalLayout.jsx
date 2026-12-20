import { useState } from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import BottomNav from './BottomNav';

export default function PortalLayout({ portal = 'student', children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#FFF8F4] text-[#252525]">
      <Sidebar
        portal={portal}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <Navbar portal={portal} onOpenSidebar={() => setMobileOpen(true)} />
        <main className="min-w-0 flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:pb-8">
          <div className="mx-auto max-w-7xl animate-fade-in-up">{children}</div>
        </main>
        <footer className="sticky bottom-0 z-20 hidden border-t border-[#F0E5DE] bg-white/95 px-6 py-3 text-xs text-[#777777] backdrop-blur-md lg:flex lg:items-center lg:justify-between lg:px-8">
          <span className="font-bold text-[#252525]">
            Swiggy <span className="text-[#FF5200]">Campus Connect</span>
          </span>
          <span>Real-time Campus Ordering · DelayShield SLA Protected</span>
        </footer>
      </div>
      <BottomNav portal={portal} />
    </div>
  );
}
