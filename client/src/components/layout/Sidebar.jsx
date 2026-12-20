import { useSelector } from 'react-redux';
import { Link, NavLink } from 'react-router-dom';
import { ChevronLeft, ChevronRight, UtensilsCrossed, X } from 'lucide-react';
import { PORTALS, PORTAL_SWITCHER } from './portalConfig';

function SidebarContent({ portal, collapsed = false, onToggleCollapse, onClose }) {
  const activePortal = PORTALS[portal] || PORTALS.student;
  const { user } = useSelector((state) => state.auth);
  const cartItems = useSelector((state) => state.cart.items || []);
  const unreadCount = useSelector((state) => state.notifications.unreadCount || 0);
  const cartCount = cartItems.reduce((sum, i) => sum + (i.qty || 0), 0);
  const isAdmin = String(user?.role || '').toUpperCase() === 'ADMIN';

  const getBadgeCount = (badgeKey) => {
    if (badgeKey === 'cart') return cartCount;
    if (badgeKey === 'notifications') return unreadCount;
    return 0;
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex h-full flex-col justify-between p-3.5">
      <div className="space-y-5">
        {/* Brand Header + Collapse Toggle */}
        <div className="flex items-center justify-between gap-2 px-1 pt-1">
          <Link to="/" onClick={onClose} className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FF5200] text-white shadow-sm shadow-[#FF5200]/25">
              <UtensilsCrossed className="h-4 w-4" />
            </span>
            {!collapsed && (
              <div className="min-w-0 leading-tight">
                <span className="block truncate text-sm font-extrabold tracking-tight text-[#252525]">
                  Swiggy
                </span>
                <span className="block truncate text-[10px] font-bold uppercase tracking-wider text-[#FF5200]">
                  Campus Connect
                </span>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#F0E5DE] bg-[#FFF8F4] text-[#777777] transition-colors hover:border-[#FF5200]/40 hover:text-[#FF5200] lg:inline-flex"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-[#777777] hover:bg-[#FFEDE3] hover:text-[#252525] lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Grouped Navigation Sections */}
        <div className="space-y-4">
          {activePortal.navSections.map((section) => (
            <div key={section.title}>
              {!collapsed && (
                <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-widest text-[#999999]">
                  {section.title}
                </p>
              )}
              <nav className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const count = getBadgeCount(item.badgeKey);
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/'}
                      onClick={onClose}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        `group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition-all duration-150 ${
                          collapsed ? 'justify-center px-2' : ''
                        } ${
                          isActive
                            ? 'bg-[#FFEDE3] text-[#C73F00]'
                            : 'text-[#555555] hover:bg-[#FFF8F4] hover:text-[#252525]'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && (
                            <span
                              className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-[#FF5200]"
                              aria-hidden="true"
                            />
                          )}
                          <Icon
                            className={`h-4 w-4 shrink-0 transition-transform duration-150 group-hover:scale-105 ${
                              isActive
                                ? 'text-[#FF5200]'
                                : 'text-[#777777] group-hover:text-[#FF5200]'
                            }`}
                          />
                          {!collapsed && (
                            <>
                              <span className="min-w-0 flex-1 truncate">{item.label}</span>
                              {count > 0 && (
                                <span
                                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${
                                    isActive
                                      ? 'bg-[#FF5200] text-white'
                                      : 'bg-[#FFEDE3] text-[#C73F00]'
                                  }`}
                                >
                                  {count}
                                </span>
                              )}
                            </>
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>

        {/* Admin-only Portal Switcher on Mobile */}
        {isAdmin && (
          <div className="border-t border-[#F0E5DE] pt-3 md:hidden">
            <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-widest text-[#999999]">
              Switch Portal
            </p>
            <div className="space-y-1">
              {PORTAL_SWITCHER.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.id}
                    to={item.to}
                    end
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold ${
                        isActive
                          ? 'bg-[#252525] text-white'
                          : 'text-[#555555] hover:bg-[#FFF8F4]'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </NavLink>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Bottom User Profile Card */}
      {user && (
        <Link
          to="/profile"
          onClick={onClose}
          title={collapsed ? user.name : undefined}
          className={`flex items-center gap-3 rounded-2xl border border-[#F0E5DE] bg-[#FFF8F4] p-2.5 transition-all hover:border-[#FF5200]/40 hover:bg-[#FFEDE3]/60 ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#252525] text-xs font-extrabold text-white">
            {initials}
          </span>
          {!collapsed && (
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-xs font-extrabold text-[#252525]">{user.name}</p>
              <p className="truncate text-[10px] font-semibold uppercase tracking-wide text-[#777777]">
                {user.role || 'STUDENT'}
              </p>
            </div>
          )}
        </Link>
      )}
    </div>
  );
}

export default function Sidebar({
  portal = 'student',
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onClose,
}) {
  return (
    <>
      <aside
        className={`hidden shrink-0 border-r border-[#F0E5DE] bg-white transition-all duration-200 lg:block ${
          collapsed ? 'w-[78px]' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen overflow-y-auto">
          <SidebarContent
            portal={portal}
            collapsed={collapsed}
            onToggleCollapse={onToggleCollapse}
            onClose={onClose}
          />
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#252525]/45 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="animate-slide-in-left relative z-10 w-72 max-w-[85vw] border-r border-[#F0E5DE] bg-white shadow-2xl">
            <SidebarContent portal={portal} onClose={onClose} />
          </aside>
        </div>
      )}
    </>
  );
}
