import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Building2,
  CreditCard,
  Edit3,
  Home,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  Upload,
  User,
  Wallet,
} from 'lucide-react';
import PortalLayout from '../components/layout/PortalLayout';
import {
  Badge,
  Button,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Modal,
  Select,
} from '../components/ui';
import * as authService from '../services/authService';
import * as paymentService from '../services/paymentService';
import { restoreSession, updateUserProfile, uploadStudentVerification } from '../store/authSlice';
import { formatINR } from '../utils/formatters';
import { useToast } from '../hooks/useToast';

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().optional(),
  collegeId: z.string().min(1, 'Select college'),
  hostelId: z.string().min(1, 'Select hostel'),
  roomNumber: z.string().optional(),
});

export default function ProfilePage() {
  const dispatch = useDispatch();
  const toast = useToast();
  const { user } = useSelector((state) => state.auth);
  const [cities, setCities] = useState([]);
  const [selectedCity, setSelectedCity] = useState('');
  const [colleges, setColleges] = useState([]);
  const [hostels, setHostels] = useState([]);
  const [ledger, setLedger] = useState({ walletBalance: user?.walletBalance || 0, payments: [] });
  const [topupAmount, setTopupAmount] = useState('250');
  const [topupLoading, setTopupLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [idFile, setIdFile] = useState(null);
  const [uploadingId, setUploadingId] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
      collegeId: user?.collegeId?._id || '',
      hostelId: user?.hostelId?._id || '',
      roomNumber: user?.roomNumber || '',
    },
  });

  useEffect(() => {
    authService.getCities().then((c) => setCities(c || [])).catch(() => {});
    authService.getCollegesByCity(selectedCity).then((c) => setColleges(c || [])).catch(() => {});
    paymentService.getWalletLedger().then((data) => setLedger(data)).catch(() => {});
  }, [selectedCity]);

  const selectedCollegeId = watch('collegeId');
  useEffect(() => {
    if (selectedCollegeId) {
      authService.getHostelsByCollege(selectedCollegeId).then((h) => setHostels(h || [])).catch(() => {});
    }
  }, [selectedCollegeId]);

  const openEditModal = () => {
    reset({
      name: user?.name || '',
      phone: user?.phone || '',
      collegeId: user?.collegeId?._id || '',
      hostelId: user?.hostelId?._id || '',
      roomNumber: user?.roomNumber || '',
    });
    setEditModalOpen(true);
  };

  const onSubmit = async (values) => {
    setSaving(true);
    const res = await dispatch(updateUserProfile(values));
    setSaving(false);
    if (updateUserProfile.fulfilled.match(res)) {
      toast.success('Profile Updated', 'Your college, hostel, and contact details are saved.');
      setEditModalOpen(false);
    } else {
      toast.error('Update Failed', res.payload || 'Could not update profile');
    }
  };

  const handleUploadId = async (e) => {
    e.preventDefault();
    if (!idFile) {
      toast.warning('Select a file', 'Choose your college ID image or PDF first.');
      return;
    }
    setUploadingId(true);
    const res = await dispatch(uploadStudentVerification(idFile));
    setUploadingId(false);
    if (uploadStudentVerification.fulfilled.match(res)) {
      toast.success('Document Uploaded', 'Your college ID is now pending Admin approval.');
      setIdFile(null);
    } else {
      toast.error('Upload Failed', res.payload || 'Could not upload document');
    }
  };

  const handleRazorpayTopup = async () => {
    const amt = Number(topupAmount);
    if (!Number.isFinite(amt) || amt < 10) {
      toast.warning('Invalid Amount', 'Minimum top-up is ₹10.');
      return;
    }
    setTopupLoading(true);
    try {
      const rzp = await paymentService.createRazorpayOrder({
        amount: amt,
        purpose: 'WALLET_TOPUP',
      });
      await paymentService.verifyRazorpayPayment({
        razorpay_order_id: rzp.razorpayOrder.id,
        razorpay_payment_id: `pay_test_${Date.now()}`,
        razorpay_signature: 'simulated_test_signature',
        amount: amt,
        purpose: 'WALLET_TOPUP',
      });
      const fresh = await paymentService.getWalletLedger();
      setLedger(fresh);
      dispatch(restoreSession());
      toast.success('Wallet Credited', `Added ${formatINR(amt)} via Razorpay Test Mode.`);
    } catch (err) {
      toast.error('Top-up Failed', err.message);
    } finally {
      setTopupLoading(false);
    }
  };

  const initials = (user?.name || 'S')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const portal =
    user?.role === 'ADMIN' ? 'admin' : user?.role === 'RUNNER' ? 'runner' : 'student';

  const profileDetails = [
    { label: 'Full Name', value: user?.name || 'Not set', icon: User },
    { label: 'Email Address', value: user?.email || 'Not set', icon: Mail },
    { label: 'Phone Number', value: user?.phone || 'Not added yet', icon: Phone },
    { label: 'College', value: user?.collegeId?.name || 'Not selected', icon: Building2 },
    { label: 'Hostel Block', value: user?.hostelId?.name || 'Not selected', icon: Home },
    { label: 'Room Number', value: user?.roomNumber || 'N/A', icon: MapPin },
  ];

  return (
    <PortalLayout portal={portal}>
      <div className="mx-auto max-w-5xl space-y-6 animate-fade-in-up">
        {/* Hero Profile Banner */}
        <section className="relative overflow-hidden rounded-3xl border border-[#F0E5DE] bg-white p-6 shadow-sm sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#FFEDE3]" />

          <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#FF5200] text-xl font-extrabold text-white shadow-md shadow-[#FF5200]/25 sm:h-20 sm:w-20 sm:text-2xl">
                {initials}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-extrabold tracking-tight text-[#252525] sm:text-2xl">
                    {user?.name}
                  </h1>
                  <Badge variant="slate">{user?.role}</Badge>
                  <Badge
                    variant={user?.collegeVerificationStatus === 'VERIFIED' ? 'emerald' : 'amber'}
                    dot
                  >
                    {user?.collegeVerificationStatus || 'UNVERIFIED'}
                  </Badge>
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-[#777777]">
                  <Mail className="h-3.5 w-3.5 text-[#FF5200]" />
                  {user?.email}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-[#777777]">
                  <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                  {user?.collegeId?.name || 'Campus'} · {user?.hostelId?.name || 'Hostel'} (Room{' '}
                  {user?.roomNumber || 'N/A'})
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-2xl border border-[#F0E5DE] bg-[#FFF8F4] px-4 py-2 text-right">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#777777]">
                  Swiggy Money
                </span>
                <span className="text-lg font-extrabold text-[#FF5200]">
                  {formatINR(ledger.walletBalance)}
                </span>
              </div>
              <Button variant="primary" leftIcon={Edit3} onClick={openEditModal}>
                Edit Profile
              </Button>
            </div>
          </div>
        </section>

        {/* College ID Verification Status */}
        {user?.role === 'STUDENT' && user?.collegeVerificationStatus !== 'VERIFIED' && (
          <Card className="border-amber-200 bg-amber-50/50">
            <CardHeader>
              <div>
                <CardTitle className="flex items-center gap-2 text-amber-950">
                  <ShieldCheck className="h-5 w-5 text-amber-600" />
                  College ID Verification
                </CardTitle>
                <CardDescription className="text-amber-800/80">
                  Upload your College ID card (JPEG, PNG, WebP, or PDF) to unlock all campus
                  ordering features.
                </CardDescription>
              </div>
              <Badge variant="amber">{user?.collegeVerificationStatus || 'UNVERIFIED'}</Badge>
            </CardHeader>
            <form
              onSubmit={handleUploadId}
              className="flex flex-col gap-3 rounded-2xl border border-dashed border-amber-300 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                onChange={(e) => setIdFile(e.target.files?.[0] || null)}
                className="text-xs text-[#252525] file:mr-3 file:cursor-pointer file:rounded-xl file:border-0 file:bg-[#252525] file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-[#141414]"
              />
              <Button type="submit" size="sm" leftIcon={Upload} loading={uploadingId}>
                Upload College ID
              </Button>
            </form>
          </Card>
        )}

        {/* Main 2-Column Content */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Modern Read-Only Profile Details Card */}
          <Card className="lg:col-span-7">
            <CardHeader>
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-[#FF5200]" />
                  Personal &amp; Campus Details
                </CardTitle>
                <CardDescription>
                  Click Edit Profile to update your contact info, college, or hostel room
                </CardDescription>
              </div>
              <Button variant="secondary" size="sm" leftIcon={Edit3} onClick={openEditModal}>
                Edit Details
              </Button>
            </CardHeader>

            <div className="grid gap-3.5 sm:grid-cols-2">
              {profileDetails.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="flex items-start gap-3 rounded-2xl border border-[#F0E5DE] bg-[#FFF8F4] p-4"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#FF5200] shadow-xs ring-1 ring-[#F0E5DE]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#777777]">
                        {item.label}
                      </p>
                      <p className="mt-0.5 truncate text-sm font-bold text-[#252525]">
                        {item.value}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Right: Swiggy Money Wallet & Ledger */}
          <div className="space-y-6 lg:col-span-5">
            <Card>
              <CardHeader>
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Wallet className="h-5 w-5 text-[#FF5200]" />
                    Swiggy Money Wallet
                  </CardTitle>
                  <CardDescription>Instant top-up via Razorpay Test Mode</CardDescription>
                </div>
                <Badge variant="emerald">{formatINR(ledger.walletBalance)}</Badge>
              </CardHeader>

              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {[100, 250, 500, 1000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setTopupAmount(String(preset))}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                        Number(topupAmount) === preset
                          ? 'border-[#FF5200] bg-[#FFEDE3] text-[#C73F00]'
                          : 'border-[#F0E5DE] bg-[#FFF8F4] text-[#777777] hover:border-[#FF5200]/40'
                      }`}
                    >
                      +{formatINR(preset)}
                    </button>
                  ))}
                </div>

                <div className="flex items-end gap-3">
                  <div className="flex-1">
                    <Input
                      label="Custom Amount (₹)"
                      type="number"
                      min={10}
                      value={topupAmount}
                      onChange={(e) => setTopupAmount(e.target.value)}
                    />
                  </div>
                  <Button
                    variant="primary"
                    leftIcon={CreditCard}
                    loading={topupLoading}
                    onClick={handleRazorpayTopup}
                  >
                    Add Money
                  </Button>
                </div>
              </div>

              <div className="mt-6 border-t border-[#F0E5DE] pt-4">
                <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[#777777]">
                  Recent Wallet Ledger
                </p>
                {ledger.payments?.length > 0 ? (
                  <div className="space-y-2.5">
                    {ledger.payments.slice(0, 5).map((p) => (
                      <div
                        key={p._id}
                        className="flex items-center justify-between rounded-2xl border border-[#F0E5DE] bg-[#FFF8F4] px-3.5 py-2.5 text-xs"
                      >
                        <div>
                          <p className="font-bold text-[#252525]">{p.purpose}</p>
                          <p className="text-[11px] text-[#777777]">
                            {p.method} · {new Date(p.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={
                              p.status === 'SUCCESS'
                                ? 'emerald'
                                : p.status === 'REFUNDED'
                                ? 'amber'
                                : 'neutral'
                            }
                          >
                            {p.status}
                          </Badge>
                          <span className="font-extrabold text-[#252525]">
                            {formatINR(p.amount)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="rounded-xl bg-[#FFF8F4] p-3 text-center text-xs text-[#777777]">
                    No wallet transactions yet.
                  </p>
                )}
              </div>
            </Card>
          </div>
        </div>

        {/* Edit Profile Modal */}
        <Modal
          isOpen={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          title="Edit Profile Details"
          description="Update your personal details, Swiggy service city, college, hostel, and room number."
          size="md"
        >
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Full Name"
                leftIcon={User}
                error={errors.name?.message}
                {...register('name')}
              />
              <Input
                label="Phone Number"
                leftIcon={Phone}
                placeholder="9876543210"
                {...register('phone')}
              />
            </div>

            <Select
              label="Swiggy Service City"
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
            >
              <option value="">All Swiggy Cities ({cities.length})</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>

            <div className="grid gap-4 sm:grid-cols-2">
              <Select label="College" error={errors.collegeId?.message} {...register('collegeId')}>
                <option value="">Select college</option>
                {colleges.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} ({c.city})
                  </option>
                ))}
              </Select>
              <Select label="Hostel" error={errors.hostelId?.message} {...register('hostelId')}>
                <option value="">Select hostel</option>
                {hostels.map((h) => (
                  <option key={h._id} value={h._id}>
                    {h.name}
                  </option>
                ))}
              </Select>
            </div>

            <Input label="Room Number" placeholder="204" {...register('roomNumber')} />

            <div className="flex justify-end gap-2.5 border-t border-[#F0E5DE] pt-4">
              <Button variant="outline" onClick={() => setEditModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" leftIcon={Save} loading={saving}>
                Save Changes
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </PortalLayout>
  );
}
