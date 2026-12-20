import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  PackageCheck,
  ShoppingBag,
  User,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Badge from '../ui/Badge';
import { PORTALS, PORTAL_SWITCHER } from './portalConfig';
import { useToast } from '../../hooks/useToast';
import { logoutUser } from '../../store/authSlice';

const ROUTE_TITLES = [
  { match: (p) => p === '/', label: 'Dashboard' },
  { match: (p) => p.startsWith('/anti-crave'), label: 'Anti-Crave' },
  { match: (p) => p.startsWith('/crave-match'), label: 'Crave-Match' },
  { match: (p) => p.startsWith('/pools'), label: 'Campus Pools' },
  { match: (p) => p.startsWith('/restaurants/'), label: 'Menu' },
  { match: (p) => p.startsWith('/restaurants'), label: 'Restaurants' },
  { match: (p) => p.startsWith('/foods/'), label: 'Dish Details' },
  { match: (p) => p.startsWith('/cart'), label: 'My Cart' },
  { match: (p) => p.startsWith('/orders'), label: 'My Orders' },
  { match: (p) => p.startsWith('/delay-shield'), label: 'DelayShield' },
  { match: (p) => p.startsWith('/notifications'), label: 'Notifications' },
  { match: (p) => p.startsWith('/profile'), label: 'Profile & ID' },
  { match: (p) => p.startsWith('/runner'), label: 'Runner Tasks' },
  { match: (p) => p.startsWith('/admin'), label: 'Ops Console' },
];

export default function Navbar({ portal = 'student', onOpenSidebar }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const { user } = useSelector((state) => state.auth);
  const cartItems = useSelector((state) => state.cart.items || []);
  const unreadCount = useSelector((state) => state.notifications.unreadCount || 0);
  const cartCount = cartItems.reduce((sum, i) => sum + (i.qty || 0), 0);
  const activePortal = PORTALS[portal] || PORTALS.student;
  const pageTitle =
    ROUTE_TITLES.find((r) => r.match(location.pathname))?.label || activePortal.label;
  const isAdmin = String(user?.role || '').toUpperCase() === 'ADMIN';

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleLogout = async () => {
    setDropdownOpen(false);
    await dispatch(logoutUser());
    toast.info('Signed out', 'Your session has been closed.');
    navigate('/login', { replace: true });
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 border-b border-[#F0E5DE] bg-white/95 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Mobile Menu + Breadcrumb Title */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#F0E5DE] bg-[#FFF8F4] text-[#252525] transition-colors hover:border-[#FF5200]/40 hover:text-[#FF5200] lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0 leading-tight">
            <p className="hidden text-[11px] font-semibold text-[#777777] sm:block">
              {activePortal.label} <span className="mx-1 text-[#D8C7BC]">/</span>{' '}
              <span className="text-[#FF5200]">{pageTitle}</span>
            </p>
            <h2 className="truncate text-base font-extrabold tracking-tight text-[#252525]">
              {pageTitle}
            </h2>
          </div>
        </div>

        {/* Center: Role-Aware Portal Switcher (Admin only) or Active Role Badge */}
        {isAdmin ? (
          <nav
            aria-label="Portal switcher"
            className="hidden items-center gap-1 rounded-full border border-[#F0E5DE] bg-[#FFF8F4] p-1 md:flex"
          >
            {PORTAL_SWITCHER.map((item) => {
              const Icon = item.icon;
              const isActive = item.id === portal;
              return (
                <Link
                  key={item.id}
                  to={item.to}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-[#FF5200] text-white shadow-sm shadow-[#FF5200]/25'
                      : 'text-[#777777] hover:bg-white hover:text-[#252525]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        ) : (
          <Badge variant={activePortal.badgeVariant} dot className="hidden md:inline-flex">
            {activePortal.label}
          </Badge>
        )}

        {/* Right: Cart, Notifications, Profile Dropdown */}
        <div className="flex items-center gap-2">
          {user && portal === 'student' && (
            <Link
              to="/cart"
              aria-label="Open cart"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#F0E5DE] bg-[#FFF8F4] px-3 text-xs font-bold text-[#252525] transition-colors hover:border-[#FF5200]/50 hover:bg-[#FFEDE3]"
            >
              <ShoppingBag className="h-4 w-4 text-[#FF5200]" />
              <span>{cartCount}</span>
            </Link>
          )}

          <Link
            to="/notifications"
            aria-label="Notifications"
            className="relative inline-flex h-9 items-center gap-1 rounded-xl border border-[#F0E5DE] bg-[#FFF8F4] px-2.5 text-[#252525] transition-colors hover:border-[#FF5200]/50 hover:bg-[#FFEDE3]"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="rounded-full bg-[#FF5200] px-1.5 py-0.5 text-[10px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </Link>

          {user && (
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                onClick={() => setDropdownOpen((o) => !o)}
                aria-expanded={dropdownOpen}
                aria-label="Account menu"
                className="inline-flex h-9 items-center gap-2 rounded-xl border border-[#F0E5DE] bg-white pl-1.5 pr-2.5 text-xs font-bold text-[#252525] transition-colors hover:border-[#FF5200]/40 hover:bg-[#FFF8F4]"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#252525] text-[10px] font-extrabold text-white">
                  {initials}
                </span>
                <span className="hidden max-w-[100px] truncate sm:inline">{user.name}</span>
                <ChevronDown className="h-3.5 w-3.5 text-[#777777]" />
              </button>

              {dropdownOpen && (
                <div className="animate-scale-in absolute right-0 mt-2 w-56 origin-top-right overflow-hidden rounded-2xl border border-[#F0E5DE] bg-white shadow-xl">
                  <div className="border-b border-[#F0E5DE] bg-[#FFF8F4] px-4 py-3">
                    <p className="truncate text-sm font-extrabold text-[#252525]">{user.name}</p>
                    <p className="truncate text-xs text-[#777777]">{user.email}</p>
                  </div>
                  <div className="p-1.5 text-sm font-medium text-[#252525]">
                    <Link
                      to="/profile"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors hover:bg-[#FFEDE3] hover:text-[#C73F00]"
                    >
                      <User className="h-4 w-4 text-[#FF5200]" />
                      Profile &amp; ID
                    </Link>
                    {portal === 'student' && (
                      <Link
                        to="/orders"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors hover:bg-[#FFEDE3] hover:text-[#C73F00]"
                      >
                        <PackageCheck className="h-4 w-4 text-[#FF5200]" />
                        My Orders
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
