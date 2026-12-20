import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Bell, CheckCheck } from 'lucide-react';
import PortalLayout from '../components/layout/PortalLayout';
import { Badge, Button, Card, EmptyState, SkeletonCard } from '../components/ui';
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../store/notificationSlice';

const FILTERS = [
  { id: 'ALL', label: 'All' },
  { id: 'UNREAD', label: 'Unread' },
  { id: 'ORDER', label: 'Orders' },
  { id: 'POOL', label: 'Pools' },
  { id: 'DELAYSHIELD', label: 'DelayShield' },
];

export default function NotificationsPage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { items, unreadCount, loading } = useSelector((state) => state.notifications);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  const filteredItems = useMemo(() => {
    if (filter === 'ALL') return items;
    if (filter === 'UNREAD') return items.filter((n) => !n.isRead);
    return items.filter((n) => String(n.type || '').toUpperCase().includes(filter));
  }, [items, filter]);

  const portal =
    user?.role === 'ADMIN' ? 'admin' : user?.role === 'RUNNER' ? 'runner' : 'student';

  return (
    <PortalLayout portal={portal}>
      <div className="mx-auto max-w-3xl space-y-6">
        <section className="animate-fade-in-up flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#F0E5DE] bg-white p-6 shadow-sm">
          <div>
            <Badge variant={unreadCount > 0 ? 'orange' : 'emerald'} dot>
              {unreadCount} Unread
            </Badge>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#252525] sm:text-3xl">
              Notifications
            </h1>
            <p className="mt-1 text-sm text-[#777777]">
              Real-time alerts persisted in MongoDB across all portals.
            </p>
          </div>
          {unreadCount > 0 && (
            <Button
              size="sm"
              variant="outline"
              leftIcon={CheckCheck}
              onClick={() => dispatch(markAllNotificationsRead())}
            >
              Mark All as Read
            </Button>
          )}
        </section>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all ${
                  active
                    ? 'bg-[#FF5200] text-white shadow-sm shadow-[#FF5200]/20'
                    : 'border border-[#F0E5DE] bg-white text-[#777777] hover:border-[#FF5200]/40 hover:text-[#252525]'
                }`}
              >
                {f.label}
                {f.id === 'UNREAD' && unreadCount > 0 ? ` (${unreadCount})` : ''}
              </button>
            );
          })}
        </div>

        {loading && items.length === 0 ? (
          <SkeletonCard />
        ) : filteredItems.length === 0 ? (
          <EmptyState
            icon={Bell}
            title={filter === 'ALL' ? 'All Caught Up' : 'No Matching Alerts'}
            description={
              filter === 'ALL'
                ? 'No notifications yet. Order, Pool, Crave-Match, and DelayShield alerts appear here.'
                : 'Try switching to All to view older notifications.'
            }
            actionLabel={filter !== 'ALL' ? 'Show All' : undefined}
            onAction={filter !== 'ALL' ? () => setFilter('ALL') : undefined}
          />
        ) : (
          <div className="space-y-3">
            {filteredItems.map((n, idx) => (
              <Card
                key={n._id}
                hover
                padding="p-4"
                className={`animate-fade-in-up stagger-${(idx % 6) + 1} ${
                  n.isRead ? 'opacity-80' : 'border-[#FF5200]/35 bg-[#FFEDE3]/25'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={n.isRead ? 'neutral' : 'orange'}>{n.type}</Badge>
                      <span className="text-sm font-bold text-[#252525]">{n.title}</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#777777]">{n.message}</p>
                    <p className="mt-1.5 text-[11px] text-[#999999]">
                      {new Date(n.createdAt).toLocaleString()}
                    </p>
                  </div>
                  {!n.isRead && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => dispatch(markNotificationRead(n._id))}
                    >
                      Mark Read
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </PortalLayout>
  );
}
