import { useSelector } from 'react-redux';
import { NavLink } from 'react-router-dom';
import { BOTTOM_NAV_BY_PORTAL } from './portalConfig';

export default function BottomNav({ portal = 'student' }) {
  const cartItems = useSelector((state) => state.cart.items || []);
  const unreadCount = useSelector((state) => state.notifications.unreadCount || 0);
  const cartCount = cartItems.reduce((sum, i) => sum + (i.qty || 0), 0);
  const items = BOTTOM_NAV_BY_PORTAL[portal] || BOTTOM_NAV_BY_PORTAL.student;

  const getBadge = (key) => {
    if (key === 'cart') return cartCount;
    if (key === 'notifications') return unreadCount;
    return 0;
  };

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[#F0E5DE] bg-white/95 backdrop-blur-md lg:hidden"
    >
      <div
        className="mx-auto grid max-w-lg px-2 py-1.5"
        style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
      >
        {items.map((item) => {
          const Icon = item.icon;
          const badge = getBadge(item.badgeKey);
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-bold transition-all duration-150 ${
                  isActive
                    ? 'bg-[#FFEDE3] text-[#FF5200]'
                    : 'text-[#777777] hover:text-[#252525]'
                }`
              }
            >
              <div className="relative">
                <Icon className="h-4 w-4" />
                {badge > 0 && (
                  <span className="absolute -right-2.5 -top-1.5 rounded-full bg-[#FF5200] px-1 text-[9px] font-bold leading-tight text-white">
                    {badge}
                  </span>
                )}
              </div>
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
