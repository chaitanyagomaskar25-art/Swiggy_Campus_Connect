import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { Clock, Plus, ShoppingBag, Users, Wallet } from 'lucide-react';
import PortalLayout from '../components/layout/PortalLayout';
import {
  Badge,
  Button,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  Input,
  Select,
  SkeletonCard,
} from '../components/ui';
import * as authService from '../services/authService';
import * as catalogService from '../services/catalogService';
import * as poolService from '../services/poolService';
import { getSocket } from '../services/socketClient';
import { formatINR } from '../utils/formatters';
import { useToast } from '../hooks/useToast';

const formatCountdown = (targetDate) => {
  if (!targetDate) return '00:00';
  const diff = Math.max(0, new Date(targetDate).getTime() - Date.now());
  const mins = Math.floor(diff / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

export default function CampusPoolsPage() {
  const { poolCode: routePoolCode } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useSelector((state) => state.auth);

  const [pools, setPools] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [hostels, setHostels] = useState([]);
  const [restaurantId, setRestaurantId] = useState('');
  const [hostelId, setHostelId] = useState('');
  const [couponDiscount, setCouponDiscount] = useState('0');
  const [poolState, setPoolState] = useState(null);
  const [subCartQty, setSubCartQty] = useState({});
  const [loading, setLoading] = useState(true);
  const [, setTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const loadList = useCallback(async () => {
    setLoading(true);
    try {
      const [poolList, restData, campusData] = await Promise.all([
        poolService.listPools(),
        catalogService.getRestaurants({ limit: 20 }),
        authService.getCampuses(),
      ]);
      setPools(poolList || []);
      setRestaurants(restData.restaurants || []);
      const userCollegeId = user?.collegeId?._id || user?.collegeId;
      const collegeHostels = (campusData.hostels || []).filter(
        (h) => h.collegeId === userCollegeId
      );
      setHostels(collegeHostels);
      if (!restaurantId && restData.restaurants?.[0]?._id) {
        setRestaurantId(restData.restaurants[0]._id);
      }
      if (!hostelId && (user?.hostelId?._id || collegeHostels[0]?._id)) {
        setHostelId(user?.hostelId?._id || collegeHostels[0]?._id);
      }
    } catch (err) {
      toast.error('Failed to load pools', err.message);
    } finally {
      setLoading(false);
    }
  }, [user, restaurantId, hostelId, toast]);

  const loadPoolDetail = useCallback(
    async (code) => {
      if (!code) return;
      setLoading(true);
      try {
        const data = await poolService.getPool(code);
        setPoolState(data);
        const me = data.participants.find(
          (p) => (p.userId?._id || p.userId) === user?._id
        );
        if (me) {
          const map = {};
          for (const item of me.items || []) {
            map[item.foodItemId?._id || item.foodItemId] = item.qty;
          }
          setSubCartQty(map);
        }
      } catch (err) {
        toast.error('Pool Error', err.message);
      } finally {
        setLoading(false);
      }
    },
    [user, toast]
  );

  useEffect(() => {
    if (!routePoolCode) {
      setPoolState(null);
      loadList();
      return;
    }

    loadPoolDetail(routePoolCode);
    const socket = getSocket();
    if (!socket) return undefined;

    socket.emit('pool:join', routePoolCode);
    const handleUpdate = () => loadPoolDetail(routePoolCode);
    const handleOrdered = (payload) => {
      toast.success('Pool Order Placed!', `Order ${payload.orderNumber} confirmed.`);
      loadPoolDetail(routePoolCode);
    };

    socket.on('pool:updated', handleUpdate);
    socket.on('pool:ordered', handleOrdered);
    return () => {
      socket.emit('pool:leave', routePoolCode);
      socket.off('pool:updated', handleUpdate);
      socket.off('pool:ordered', handleOrdered);
    };
  }, [routePoolCode, loadList, loadPoolDetail, toast]);

  const handleCreatePool = async (e) => {
    e.preventDefault();
    try {
      const data = await poolService.createPool({
        restaurantId,
        hostelId,
        couponDiscount: Number(couponDiscount) || 0,
      });
      toast.success('Pool Created', `Pool ${data.pool.poolCode} is live for 15 minutes!`);
      navigate(`/pools/${data.pool.poolCode}`);
    } catch (err) {
      toast.error('Create Failed', err.message);
    }
  };

  if (!routePoolCode) {
    return (
      <PortalLayout portal="student">
        <div className="space-y-6">
          <section className="animate-fade-in-up relative overflow-hidden rounded-3xl border border-[#F0E5DE] bg-white p-6 shadow-sm sm:p-8">
            <div className="pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full bg-[#FFEDE3]" />
            <div className="relative">
              <Badge variant="orange" dot>
                15-Minute Hostel Group Ordering
              </Badge>
              <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#252525] sm:text-3xl">
                Campus Pools
              </h1>
              <p className="mt-1 text-sm text-[#777777]">
                Pool orders with hostelmates to unlock 50% off (₹299+ &amp; 3+ people) or ₹0 external
                delivery fee (₹500+ &amp; 4+ people or 3+ rooms).
              </p>
            </div>
          </section>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Start a New Hostel Pool</CardTitle>
                <CardDescription>Choose restaurant, hostel drop, and optional coupon</CardDescription>
              </div>
            </CardHeader>
            <form onSubmit={handleCreatePool} className="grid gap-4 sm:grid-cols-4">
              <Select
                label="Restaurant"
                value={restaurantId}
                onChange={(e) => setRestaurantId(e.target.value)}
              >
                {restaurants.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.name}
                  </option>
                ))}
              </Select>
              <Select label="Hostel" value={hostelId} onChange={(e) => setHostelId(e.target.value)}>
                {hostels.map((h) => (
                  <option key={h._id} value={h._id}>
                    {h.name}
                  </option>
                ))}
              </Select>
              <Input
                label="Coupon Discount (₹)"
                type="number"
                min={0}
                value={couponDiscount}
                onChange={(e) => setCouponDiscount(e.target.value)}
              />
              <div className="flex items-end">
                <Button type="submit" leftIcon={Plus} className="w-full">
                  Create Pool
                </Button>
              </div>
            </form>
          </Card>

          {loading ? (
            <SkeletonCard />
          ) : pools.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No Active Pools"
              description="Start a new pool above to invite hostelmates and save on delivery fees."
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {pools.map((p) => (
                <Card key={p._id} hover>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Badge variant="orange">{p.poolCode}</Badge>
                      <h2 className="mt-2 text-base font-bold text-slate-900">
                        {p.restaurantId?.name}
                      </h2>
                      <p className="text-xs text-slate-500">
                        {p.hostelId?.name} · Host: {p.hostUserId?.name}
                      </p>
                    </div>
                    <Badge variant={p.deliveryFee === 0 ? 'emerald' : 'amber'}>
                      Ext. Fee: {formatINR(p.deliveryFee)}
                    </Badge>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-600">
                      <Clock className="h-3.5 w-3.5 text-[#FC8019]" />
                      {formatCountdown(p.expiresAt)} left
                    </span>
                    <Button size="sm" onClick={() => navigate(`/pools/${p.poolCode}`)}>
                      Open Pool
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </PortalLayout>
    );
  }

  if (loading || !poolState) {
    return (
      <PortalLayout portal="student">
        <SkeletonCard />
      </PortalLayout>
    );
  }

  const { pool, participants, menu } = poolState;
  const isHost = (pool.hostUserId?._id || pool.hostUserId) === user?._id;
  const me = participants.find((p) => (p.userId?._id || p.userId) === user?._id);

  const handleSaveSubCart = async () => {
    const items = Object.entries(subCartQty)
      .filter(([, qty]) => qty > 0)
      .map(([foodItemId, qty]) => ({ foodItemId, qty }));
    try {
      const data = await poolService.updateSubCart(pool.poolCode, items);
      setPoolState(data);
      toast.success('Sub-Cart Saved', 'Pool totals and delivery tier recalculated.');
    } catch (err) {
      toast.error('Update Failed', err.message);
    }
  };

  return (
    <PortalLayout portal="student">
      <div className="space-y-6 animate-fade-in-up">
        <Card className="bg-[#0F172A] text-white">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="orange" dot>
                  {pool.poolCode}
                </Badge>
                <Badge variant={pool.status === 'OPEN' ? 'emerald' : 'amber'}>{pool.status}</Badge>
                <Badge variant="slate">{pool.deliveryTierLabel}</Badge>
              </div>
              <h1 className="mt-2 text-xl font-extrabold sm:text-2xl">
                {pool.restaurantId?.name} → {pool.hostelId?.name}
              </h1>
              <p className="mt-1 text-xs text-slate-300">
                External Delivery: {formatINR(pool.deliveryFee)} · Campus Runner Fee (Separate):{' '}
                {formatINR(pool.runnerFee)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-400">
                {pool.status === 'PAYMENT_WINDOW' ? '3-Min Payment Window' : 'Pool Countdown'}
              </p>
              <p className="text-2xl font-extrabold text-[#FC8019]">
                {formatCountdown(
                  pool.status === 'PAYMENT_WINDOW' ? pool.paymentWindowExpiresAt : pool.expiresAt
                )}
              </p>
            </div>
          </div>
        </Card>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <div>
                <CardTitle>Your Sub-Cart</CardTitle>
                <CardDescription>Select items from {pool.restaurantId?.name}</CardDescription>
              </div>
              {!me && pool.status === 'OPEN' && (
                <Button
                  size="sm"
                  onClick={async () => {
                    const data = await poolService.joinPool(pool.poolCode);
                    setPoolState(data);
                    toast.success('Joined Pool', `You joined ${pool.poolCode}`);
                  }}
                >
                  Join Pool
                </Button>
              )}
            </CardHeader>

            <div className="space-y-2.5">
              {menu.map((item) => {
                const q = subCartQty[item._id] || 0;
                return (
                  <div
                    key={item._id}
                    className="flex items-center justify-between rounded-xl border border-slate-200 p-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900">{item.name}</p>
                      <p className="text-xs text-slate-500">{formatINR(item.price)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={!me || pool.status !== 'OPEN'}
                        onClick={() =>
                          setSubCartQty((prev) => ({
                            ...prev,
                            [item._id]: Math.max(0, (prev[item._id] || 0) - 1),
                          }))
                        }
                      >
                        -
                      </Button>
                      <span className="w-6 text-center text-sm font-bold">{q}</span>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={!me || pool.status !== 'OPEN'}
                        onClick={() =>
                          setSubCartQty((prev) => ({
                            ...prev,
                            [item._id]: (prev[item._id] || 0) + 1,
                          }))
                        }
                      >
                        +
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>

            {me && pool.status === 'OPEN' && (
              <Button className="mt-4" leftIcon={ShoppingBag} onClick={handleSaveSubCart}>
                Save Sub-Cart
              </Button>
            )}
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Participants &amp; Split</CardTitle>
                <CardDescription>Subtotal: {formatINR(pool.subtotal)}</CardDescription>
              </div>
            </CardHeader>
            <div className="space-y-2.5">
              {participants.map((p) => (
                <div key={p._id} className="rounded-xl bg-slate-50 p-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{p.userId?.name}</span>
                    <Badge variant={p.paymentStatus === 'PAID' ? 'emerald' : 'amber'}>
                      {p.paymentStatus}
                    </Badge>
                  </div>
                  <div className="mt-1.5 flex justify-between text-slate-600">
                    <span>Items: {formatINR(p.shareAmount)} + GST {formatINR(p.gstShare)}</span>
                    <span className="font-bold text-slate-900">
                      Pay: {formatINR(p.payableAmount)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-2">
              {me && me.paymentStatus !== 'PAID' && ['OPEN', 'PAYMENT_WINDOW'].includes(pool.status) && (
                <Button
                  variant="emerald"
                  className="w-full"
                  leftIcon={Wallet}
                  onClick={async () => {
                    try {
                      const data = await poolService.payShare(pool.poolCode);
                      setPoolState(data);
                      toast.success('Share Paid', 'Payment recorded in MongoDB.');
                    } catch (err) {
                      toast.error('Payment Failed', err.message);
                    }
                  }}
                >
                  Pay My Share ({formatINR(me.payableAmount)})
                </Button>
              )}

              {isHost && ['OPEN', 'PAYMENT_WINDOW'].includes(pool.status) && (
                <>
                  {!pool.hasExtended && (
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={async () => {
                        try {
                          const data = await poolService.extendPoolOnce(pool.poolCode);
                          setPoolState(data);
                          toast.info('Extended +5 mins', 'One-time extension applied.');
                        } catch (err) {
                          toast.error('Extend Failed', err.message);
                        }
                      }}
                    >
                      Extend +5 Mins (Once)
                    </Button>
                  )}
                  <Button
                    variant="secondary"
                    className="w-full"
                    onClick={async () => {
                      try {
                        const res = await poolService.convertToSolo(pool.poolCode);
                        toast.success('Converted to Solo', `Order ${res.order.orderNumber}`);
                        await loadPoolDetail(pool.poolCode);
                      } catch (err) {
                        toast.error('Convert Failed', err.message);
                      }
                    }}
                  >
                    Convert to Solo Order
                  </Button>
                  <Button
                    variant="primary"
                    className="w-full"
                    onClick={async () => {
                      try {
                        const res = await poolService.checkoutPool(pool.poolCode);
                        toast.success('Pool Ordered!', `Order ${res.order.orderNumber}`);
                        await loadPoolDetail(pool.poolCode);
                      } catch (err) {
                        toast.error('Checkout Failed', err.message);
                      }
                    }}
                  >
                    Confirm &amp; Checkout Pool
                  </Button>
                </>
              )}
            </div>
          </Card>
        </div>
      </div>
    </PortalLayout>
  );
}
