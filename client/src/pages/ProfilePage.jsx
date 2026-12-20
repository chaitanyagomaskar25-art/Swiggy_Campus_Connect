import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Building2, Edit3, Home, Mail, MapPin, Phone, User } from 'lucide-react';
import PortalLayout from '../components/layout/PortalLayout';
import { Badge, Button, Card, CardDescription, CardHeader, CardTitle } from '../components/ui';
import ProfileEditModal from '../components/profile/ProfileEditModal';
import VerificationCard from '../components/profile/VerificationCard';
import WalletSection from '../components/profile/WalletSection';
import * as paymentService from '../services/paymentService';
import { restoreSession, updateUserProfile, uploadStudentVerification } from '../store/authSlice';
import { formatINR } from '../utils/formatters';
import { useToast } from '../hooks/useToast';

export default function ProfilePage() {
  const dispatch = useDispatch();
  const toast = useToast();
  const { user } = useSelector((state) => state.auth);
  const [ledger, setLedger] = useState({ walletBalance: user?.walletBalance || 0, payments: [] });
  const [topupLoading, setTopupLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingId, setUploadingId] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);

  useEffect(() => {
    paymentService.getWalletLedger().then((data) => setLedger(data)).catch(() => {});
  }, []);

  const handleSaveProfile = async (values) => {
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

  const handleUploadId = async (idFile) => {
    if (!idFile) {
      toast.warning('Select a file', 'Choose your college ID image or PDF first.');
      return false;
    }
    setUploadingId(true);
    const res = await dispatch(uploadStudentVerification(idFile));
    setUploadingId(false);
    if (uploadStudentVerification.fulfilled.match(res)) {
      toast.success('Document Uploaded', 'Your college ID is now pending Admin approval.');
      return true;
    }
    toast.error('Upload Failed', res.payload || 'Could not upload document');
    return false;
  };

  const handleRazorpayTopup = async (rawAmount) => {
    const amt = Number(rawAmount);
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
              <Button variant="primary" leftIcon={Edit3} onClick={() => setEditModalOpen(true)}>
                Edit Profile
              </Button>
            </div>
          </div>
        </section>

        {/* College ID Verification Status */}
        {user?.role === 'STUDENT' && user?.collegeVerificationStatus !== 'VERIFIED' && (
          <VerificationCard
            status={user?.collegeVerificationStatus}
            uploading={uploadingId}
            onUpload={handleUploadId}
          />
        )}

        {/* Main 2-Column Content */}
        <div className="grid gap-6 lg:grid-cols-12">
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
              <Button
                variant="secondary"
                size="sm"
                leftIcon={Edit3}
                onClick={() => setEditModalOpen(true)}
              >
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

          <div className="space-y-6 lg:col-span-5">
            <WalletSection
              ledger={ledger}
              loading={topupLoading}
              onTopup={handleRazorpayTopup}
            />
          </div>
        </div>

        <ProfileEditModal
          isOpen={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          user={user}
          saving={saving}
          onSave={handleSaveProfile}
        />
      </div>
    </PortalLayout>
  );
}
