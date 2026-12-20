import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Package, ShieldAlert, XCircle } from 'lucide-react';
import PortalLayout from '../components/layout/PortalLayout';
import {
  Badge,
  Button,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  OrderTimeline,
  SkeletonCard,
} from '../components/ui';
import * as orderService from '../services/orderService';
import { getSocket } from '../services/socketClient';
import { formatINR } from '../utils/formatters';
import { useToast } from '../hooks/useToast';

export default function OrdersPage() {
  const { id: routeOrderId } = useParams();
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const data = await orderService.getMyOrders();
      setOrders(data.orders || []);
      const targetId = routeOrderId || data.orders?.[0]?._id;
      if (targetId) {
        const d = await orderService.getOrderDetail(targetId);
        setDetail(d);
      } else {
        setDetail(null);
      }
    } catch (err) {
      toast.error('Orders Error', err.message);
    } finally {
      setLoading(false);
    }
  }, [routeOrderId, toast]);

  useEffect(() => {
    loadOrders();
    const socket = getSocket();
    if (!socket) return undefined;

    const handleStatus = (payload) => {
      toast.info('Order Updated', `${payload.orderNumber} is now ${payload.status}`);
      loadOrders();
    };
    socket.on('order:status_changed', handleStatus);
    return () => socket.off('order:status_changed', handleStatus);
  }, [loadOrders, toast]);

  const handleCancel = async (orderId) => {
    try {
      await orderService.cancelOrder(orderId, 'Cancelled by student from Orders page');
      toast.success('Order Cancelled', 'Refund credited to your Swiggy Money wallet.');
      await loadOrders();
    } catch (err) {
      toast.error('Cancellation Blocked', err.message);
    }
  };

  return (
    <PortalLayout portal="student">
      <div className="space-y-6">
        <section className="animate-fade-in-up rounded-3xl border border-[#F0E5DE] bg-white p-6 shadow-sm">
          <Badge variant="orange" dot>
            Live Order Tracker
          </Badge>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#252525] sm:text-3xl">
            Your Campus Orders
          </h1>
          <p className="mt-1 text-sm text-[#777777]">
            Track SOLO, CRAVE_MATCH, and CAMPUS_POOL orders in real time via Socket.IO.
          </p>
        </section>

        {loading ? (
          <SkeletonCard />
        ) : orders.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No Orders Yet"
            description="Place an order from your cart, Crave-Match, or Campus Pools."
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-3">
              {orders.map((ord, idx) => {
                const isSelected = detail?.order?._id === ord._id;
                return (
                  <Link
                    key={ord._id}
                    to={`/orders/${ord._id}`}
                    className={`animate-fade-in-up stagger-${(idx % 6) + 1} block`}
                  >
                    <Card
                      hover
                      padding="p-4"
                      className={
                        isSelected
                          ? 'border-[#FC8019] bg-orange-50/40 ring-1 ring-orange-200'
                          : ''
                      }
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-slate-900">{ord.orderNumber}</span>
                        <Badge
                          variant={
                            ord.status === 'DELIVERED'
                              ? 'emerald'
                              : ord.status === 'CANCELLED'
                              ? 'rose'
                              : 'orange'
                          }
                        >
                          {ord.status}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {ord.restaurantId?.name} · {ord.sourceType}
                      </p>
                      <p className="mt-2 text-sm font-extrabold text-slate-900">
                        {formatINR(ord.totalAmount)}
                      </p>
                    </Card>
                  </Link>
                );
              })}
            </div>

            {detail?.order && (
              <Card className="animate-fade-in-up stagger-2 lg:col-span-2">
                <CardHeader className="flex-wrap">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle>{detail.order.orderNumber}</CardTitle>
                      <Badge variant="slate">{detail.order.sourceType}</Badge>
                      <Badge
                        variant={
                          detail.order.paymentStatus === 'PAID'
                            ? 'emerald'
                            : detail.order.paymentStatus === 'REFUNDED'
                            ? 'amber'
                            : 'rose'
                        }
                      >
                        {detail.order.paymentStatus}
                      </Badge>
                    </div>
                    <CardDescription className="mt-1">
                      {detail.order.restaurantId?.name} → {detail.order.hostelId?.name}
                    </CardDescription>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {['PLACED', 'PREPARING'].includes(detail.order.status) && (
                      <Button
                        size="sm"
                        variant="danger"
                        leftIcon={XCircle}
                        onClick={() => handleCancel(detail.order._id)}
                      >
                        Cancel &amp; Refund
                      </Button>
                    )}
                    <Link to={`/delay-shield/${detail.order._id}`}>
                      <Button size="sm" variant="secondary" leftIcon={ShieldAlert}>
                        DelayShield &amp; Help
                      </Button>
                    </Link>
                  </div>
                </CardHeader>

                <div className="mb-5 rounded-2xl border border-[#F0E5DE] bg-[#FFF8F4] p-4">
                  <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-[#777777]">
                    Live Delivery Progress
                  </p>
                  <OrderTimeline status={detail.order.status} />
                </div>

                <div className="space-y-2.5 rounded-2xl bg-slate-50/80 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Historical Item Snapshots
                  </p>
                  {detail.items.map((item) => (
                    <div key={item._id} className="flex justify-between text-sm">
                      <span className="text-slate-700">
                        {item.quantity} × {item.itemNameSnapshot}
                      </span>
                      <span className="font-bold text-slate-900">{formatINR(item.lineTotal)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between border-t border-slate-200 pt-2.5 text-base font-extrabold">
                    <span>Total</span>
                    <span className="text-[#FC8019]">{formatINR(detail.order.totalAmount)}</span>
                  </div>
                </div>
              </Card>
            )}
          </div>
        )}
      </div>
    </PortalLayout>
  );
}
