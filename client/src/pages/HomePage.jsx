import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Bell,
  CheckCircle2,
  HeartHandshake,
  Lock,
  PackageCheck,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Upload,
  Users,
  Wallet,
} from 'lucide-react';
import PortalLayout from '../components/layout/PortalLayout';
import { Badge, Button, Card, CardDescription, CardHeader, CardTitle } from '../components/ui';
import { fetchServerHealth } from '../store/appSlice';
import { uploadStudentVerification } from '../store/authSlice';
import * as authService from '../services/authService';
import { formatINR } from '../utils/formatters';
import { useToast } from '../hooks/useToast';

const CRAVING_SPOTS = [
  {
    id: 'khichdi',
    mood: 'Exam Night Light',
    dish: 'Classic Dal Khichdi Comfort',
    kitchen: 'Bowl & Balance',
    price: '₹149',
    image: '/images/dish-khichdi.jpg',
    to: '/anti-crave',
  },
  {
    id: 'paneer',
    mood: 'High Protein',
    dish: 'Smoky Paneer Tikka Platter',
    kitchen: 'Tandoor Junction',
    price: '₹229',
    image: '/images/dish-paneer.jpg',
    to: '/restaurants',
  },
  {
    id: 'dosa',
    mood: 'Quick Between Classes',
    dish: 'Golden Ghee Masala Dosa',
    kitchen: 'Dakshin Express',
    price: '₹129',
    image: '/images/dish-dosa.jpg',
    to: '/anti-crave',
  },
  {
    id: 'biryani',
    mood: 'Late-Night Pool',
    dish: 'Hyderabadi Handi Dum Biryani',
    kitchen: "Nizam's Campus Kitchen",
    price: '₹249',
    image: '/images/dish-biryani.jpg',
    to: '/pools',
  },
];

const QUICK_LAUNCHERS = [
  {
    to: '/anti-crave',
    title: 'Anti-Crave Engine',
    subtitle: 'Elimination-first filters',
    icon: Sparkles,
  },
  {
    to: '/crave-match',
    title: 'Crave-Match Rooms',
    subtitle: 'Swipe live with friends',
    icon: HeartHandshake,
  },
  {
    to: '/pools',
    title: 'Campus Pools',
    subtitle: 'Unlock ₹0 delivery tier',
    icon: Users,
  },
  {
    to: '/orders',
    title: 'Orders & DelayShield',
    subtitle: 'Live gate-to-hostel tracking',
    icon: ShieldCheck,
  },
];

export default function HomePage() {
  const dispatch = useDispatch();
  const toast = useToast();
  const { user } = useSelector((state) => state.auth);
  const { health } = useSelector((state) => state.app);
  const cartItems = useSelector((state) => state.cart.items || []);
  const notifications = useSelector((state) => state.notifications?.items || []);
  const unreadCount = useSelector((state) => state.notifications?.unreadCount || 0);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [activeSpotId, setActiveSpotId] = useState(CRAVING_SPOTS[0].id);

  useEffect(() => {
    dispatch(fetchServerHealth());
  }, [dispatch]);

  const isVerified = user?.collegeVerificationStatus === 'VERIFIED';
  const cartCount = cartItems.reduce((sum, i) => sum + (i.qty || 0), 0);
  const activeSpot = CRAVING_SPOTS.find((s) => s.id === activeSpotId) || CRAVING_SPOTS[0];
  const recentNotifs = notifications.slice(0, 3);

  const handleUploadVerification = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      toast.warning('Select a file', 'Choose your college ID image or PDF first.');
      return;
    }
    setUploading(true);
    const res = await dispatch(uploadStudentVerification(selectedFile));
    setUploading(false);
    if (uploadStudentVerification.fulfilled.match(res)) {
      toast.success('Document Uploaded', 'Your college ID is now pending Admin approval.');
      setSelectedFile(null);
    } else {
      toast.error('Upload Failed', res.payload || 'Could not upload document');
    }
  };

  const handleTestRestrictedAccess = async () => {
    try {
      const res = await authService.checkRestrictedStudent();
      toast.success('Access Granted', res.message);
    } catch (err) {
      toast.error('Access Blocked (403)', err.message);
    }
  };

  return (
    <PortalLayout portal="student">
      <div className="space-y-6">
        {/* Personalized Welcome Hero */}
        <section className="relative overflow-hidden rounded-3xl border border-[#F0E5DE] bg-white p-6 shadow-[0_6px_24px_-12px_rgba(37,37,37,0.08)] sm:p-8">
          <div
            className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#FFEDE3]"
            aria-hidden="true"
          />
          <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={isVerified ? 'emerald' : 'amber'} dot>
                  Verification: {user?.collegeVerificationStatus || 'UNVERIFIED'}
                </Badge>
                <Badge variant="orange" dot>
                  Campus Live
                </Badge>
              </div>
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-[#252525] sm:text-4xl">
                  Welcome, <span className="text-[#FF5200]">{user?.name}</span>
                </h1>
                <p className="mt-1.5 text-sm text-[#777777]">
                  {user?.collegeId?.name || 'Campus'} · {user?.hostelId?.name || 'Hostel'} (Room{' '}
                  {user?.roomNumber || 'N/A'})
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Link to="/restaurants">
                <Button variant="primary" leftIcon={Store}>
                  Browse Restaurants
                </Button>
              </Link>
              <Link to="/cart">
                <Button variant="outline" leftIcon={ShoppingBag}>
                  View Cart
                </Button>
              </Link>
              <Button
                variant={isVerified ? 'emerald' : 'secondary'}
                leftIcon={isVerified ? CheckCircle2 : Lock}
                onClick={handleTestRestrictedAccess}
              >
                Test Restricted Feature
              </Button>
            </div>
          </div>
        </section>

        {/* Live Summary Stats Strip */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link to="/profile" className="block">
            <Card hover padding="p-4" className="h-full">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#777777]">Swiggy Money</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFEDE3] text-[#FF5200]">
                  <Wallet className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-2 text-2xl font-extrabold text-[#252525]">
                {formatINR(user?.walletBalance || 0)}
              </p>
            </Card>
          </Link>

          <Link to="/cart" className="block">
            <Card hover padding="p-4" className="h-full">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#777777]">Items in Cart</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFEDE3] text-[#FF5200]">
                  <ShoppingBag className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-2 text-2xl font-extrabold text-[#252525]">{cartCount}</p>
            </Card>
          </Link>

          <Link to="/notifications" className="block">
            <Card hover padding="p-4" className="h-full">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#777777]">Unread Alerts</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFEDE3] text-[#FF5200]">
                  <Bell className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-2 text-2xl font-extrabold text-[#252525]">{unreadCount}</p>
            </Card>
          </Link>

          <Link to="/orders" className="block">
            <Card hover padding="p-4" className="h-full">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#777777]">Backend Status</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <Activity className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-2 text-base font-extrabold capitalize text-emerald-700">
                {health?.database || 'checking'}
              </p>
            </Card>
          </Link>
        </section>

        {!isVerified && (
          <Card className="border-amber-200 bg-amber-50/60">
            <CardHeader>
              <div>
                <CardTitle className="flex items-center gap-2 text-amber-950">
                  <ShieldAlert className="h-5 w-5 text-amber-600" />
                  College Verification Required
                </CardTitle>
                <CardDescription className="text-amber-800/80">
                  Upload your College ID card (JPEG, PNG, WebP, or PDF). Unverified students cannot
                  access restricted features until an Admin approves your ID.
                </CardDescription>
              </div>
              <Badge variant="amber">{user?.collegeVerificationStatus}</Badge>
            </CardHeader>

            <form
              onSubmit={handleUploadVerification}
              className="flex flex-col gap-3 rounded-2xl border border-dashed border-amber-300 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                className="text-xs text-[#252525] file:mr-3 file:cursor-pointer file:rounded-xl file:border-0 file:bg-[#252525] file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-[#141414]"
              />
              <Button type="submit" size="sm" leftIcon={Upload} loading={uploading}>
                Upload College ID
              </Button>
            </form>
          </Card>
        )}

        {/* Featured Craving Spotlight + Quick Shortcuts */}
        <div className="grid items-stretch gap-6 lg:grid-cols-12">
          <div className="relative overflow-hidden rounded-3xl border border-[#F0E5DE] bg-[#252525] text-white shadow-lg lg:col-span-7">
            <img
              key={activeSpot.id}
              src={activeSpot.image}
              alt={activeSpot.dish}
              className="animate-scale-in h-64 w-full object-cover sm:h-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
            <div className="absolute left-4 top-4 flex flex-wrap gap-1.5">
              {CRAVING_SPOTS.map((spot) => (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => setActiveSpotId(spot.id)}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold transition-all ${
                    spot.id === activeSpot.id
                      ? 'bg-[#FF5200] text-white shadow-md'
                      : 'bg-black/55 text-white/90 backdrop-blur-xs hover:bg-black/75'
                  }`}
                >
                  {spot.mood}
                </button>
              ))}
            </div>
            <div className="absolute inset-x-5 bottom-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-orange-300">
                  {activeSpot.kitchen}
                </p>
                <h2 className="text-xl font-extrabold sm:text-2xl">{activeSpot.dish}</h2>
              </div>
              <Link to={activeSpot.to}>
                <Button size="sm" variant="primary" rightIcon={ArrowRight}>
                  Explore · {activeSpot.price}
                </Button>
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3 lg:col-span-5">
            {QUICK_LAUNCHERS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className="group flex flex-1 items-center justify-between gap-4 rounded-2xl border border-[#F0E5DE] bg-white px-5 py-4 shadow-[0_2px_10px_-4px_rgba(37,37,37,0.05)] transition-all hover:-translate-y-0.5 hover:border-[#FF5200]/40 hover:bg-[#FFF8F4]"
                >
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFEDE3] text-[#FF5200] transition-transform group-hover:scale-105">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-extrabold text-[#252525] group-hover:text-[#FF5200]">
                        {item.title}
                      </p>
                      <p className="text-xs text-[#777777]">{item.subtitle}</p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#CBB8AD] transition-transform group-hover:translate-x-1 group-hover:text-[#FF5200]" />
                </Link>
              );
            })}
          </div>
        </div>

        {/* Recent Activity + Backend Connection */}
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader>
              <div>
                <CardTitle className="flex items-center gap-2">
                  <PackageCheck className="h-4 w-4 text-[#FF5200]" />
                  Recent Notifications
                </CardTitle>
                <CardDescription>Latest real-time updates across your account</CardDescription>
              </div>
              <Link to="/notifications" className="text-xs font-bold text-[#FF5200] hover:underline">
                View all
              </Link>
            </CardHeader>
            {recentNotifs.length === 0 ? (
              <p className="rounded-xl bg-[#FFF8F4] px-4 py-5 text-center text-xs text-[#777777]">
                No recent notifications yet. Order, Pool, and DelayShield updates appear here.
              </p>
            ) : (
              <div className="space-y-2.5">
                {recentNotifs.map((n) => (
                  <div
                    key={n._id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-[#F0E5DE] bg-[#FFF8F4] px-4 py-3"
                  >
                    <div>
                      <p className="text-xs font-bold text-[#252525]">{n.title}</p>
                      <p className="mt-0.5 text-xs text-[#777777]">{n.message}</p>
                    </div>
                    <Badge variant={n.isRead ? 'neutral' : 'orange'}>{n.type}</Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader>
              <div>
                <CardTitle>Backend Connection</CardTitle>
                <CardDescription>Live API &amp; MongoDB health</CardDescription>
              </div>
              <Badge variant={health?.status === 'ok' ? 'emerald' : 'amber'} dot>
                {health?.database || 'checking'}
              </Badge>
            </CardHeader>
            <div className="rounded-2xl bg-[#FFF8F4] p-4 text-xs text-[#777777]">
              <p className="font-semibold text-[#252525]">
                Service: {health?.service || 'swiggy-campus-connect-server'}
              </p>
              <p className="mt-1">
                Socket.IO real-time sync is active for orders, pools, Crave-Match rooms, and
                DelayShield alerts.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </PortalLayout>
  );
}
