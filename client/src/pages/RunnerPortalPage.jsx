import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Bike, CheckCircle2, Lock, ShieldCheck, Wallet } from 'lucide-react';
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
  SkeletonCard,
  Table,
} from '../components/ui';
import * as authService from '../services/authService';
import * as runnerService from '../services/runnerService';
import { getSocket } from '../services/socketClient';
import { formatINR } from '../utils/formatters';
import { useToast } from '../hooks/useToast';

export default function RunnerPortalPage() {
  const toast = useToast();
  const { user } = useSelector((state) => state.auth);
  const [profile, setProfile] = useState(null);
  const [hostels, setHostels] = useState([]);
  const [availableTasks, setAvailableTasks] = useState([]);
  const [myTasks, setMyTasks] = useState([]);
  const [earningsData, setEarningsData] = useState({ totalEarnings: 0, totalTrips: 0, averagePayout: 0, earnings: [] });
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('offers');

  // Onboarding form state
  const [studentIdNumber, setStudentIdNumber] = useState('');
  const [emergencyContactName, setEmergencyContactName] = useState('');
  const [emergencyContactPhone, setEmergencyContactPhone] = useState('');
  const [selectedZones, setSelectedZones] = useState([]);
  const [safetyAgreed, setSafetyAgreed] = useState(false);
  const [idCardFile, setIdCardFile] = useState(null);

  // OTP inputs keyed by assignmentId
  const [otpInputs, setOtpInputs] = useState({});
  const [safetyChecks, setSafetyChecks] = useState({});

  const loadRunnerData = useCallback(async () => {
    setLoading(true);
    try {
      const [prof, campusData] = await Promise.all([
        runnerService.getRunnerProfile(),
        authService.getCampuses(),
      ]);
      setProfile(prof);
      const userCollegeId = user?.collegeId?._id || user?.collegeId;
      setHostels((campusData.hostels || []).filter((h) => h.collegeId === userCollegeId));

      if (prof?.verificationStatus === 'VERIFIED') {
        const [avail, mine, earn] = await Promise.all([
          runnerService.getAvailableTasks(),
          runnerService.getMyTasks(),
          runnerService.getEarnings({ fromDate: fromDate || undefined, toDate: toDate || undefined }),
        ]);
        setAvailableTasks(avail || []);
        setMyTasks(mine || []);
        setEarningsData(earn);
      }
    } catch (err) {
      toast.error('Runner Load Error', err.message);
    } finally {
      setLoading(false);
    }
  }, [user, fromDate, toDate, toast]);

  useEffect(() => {
    loadRunnerData();
    const socket = getSocket();
    if (!socket) return undefined;
    const handleUpdate = () => loadRunnerData();
    socket.on('runner:task_updated', handleUpdate);
    return () => socket.off('runner:task_updated', handleUpdate);
  }, [loadRunnerData]);

  const handleOnboard = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('studentIdNumber', studentIdNumber);
    fd.append('emergencyContactName', emergencyContactName);
    fd.append('emergencyContactPhone', emergencyContactPhone);
    fd.append('preferredHostelZones', selectedZones.join(','));
    fd.append('safetyAgreementAccepted', String(safetyAgreed));
    if (idCardFile) fd.append('idCard', idCardFile);

    try {
      await runnerService.onboardRunner(fd);
      toast.success('Application Submitted', 'Waiting for Admin approval.');
      await loadRunnerData();
    } catch (err) {
      toast.error('Onboarding Failed', err.message);
    }
  };

  if (loading) {
    return (
      <PortalLayout portal="runner">
        <SkeletonCard />
      </PortalLayout>
    );
  }

  if (!profile) {
    return (
      <PortalLayout portal="runner">
        <div className="mx-auto max-w-2xl space-y-6 animate-fade-in-up">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Apply as a Campus Runner</CardTitle>
                <CardDescription>
                  Complete college ID verification, emergency contact, hostel zones, and safety
                  agreement
                </CardDescription>
              </div>
            </CardHeader>
            <form onSubmit={handleOnboard} className="space-y-4">
              <Input
                label="Student ID Number"
                required
                placeholder="IITD-2024-RUN-02"
                value={studentIdNumber}
                onChange={(e) => setStudentIdNumber(e.target.value)}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Emergency Contact Name"
                  required
                  value={emergencyContactName}
                  onChange={(e) => setEmergencyContactName(e.target.value)}
                />
                <Input
                  label="Emergency Contact Phone"
                  required
                  value={emergencyContactPhone}
                  onChange={(e) => setEmergencyContactPhone(e.target.value)}
                />
              </div>
              <div>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Preferred Hostel Zones
                </p>
                <div className="flex flex-wrap gap-2">
                  {hostels.map((h) => {
                    const checked = selectedZones.includes(h._id);
                    return (
                      <button
                        key={h._id}
                        type="button"
                        onClick={() =>
                          setSelectedZones((prev) =>
                            checked ? prev.filter((id) => id !== h._id) : [...prev, h._id]
                          )
                        }
                        className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                          checked
                            ? 'border-[#FC8019] bg-[#FC8019] text-white'
                            : 'border-slate-200 bg-white text-slate-700'
                        }`}
                      >
                        {h.name}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  College ID Card Image
                </label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  onChange={(e) => setIdCardFile(e.target.files?.[0] || null)}
                  className="text-xs"
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={safetyAgreed}
                  onChange={(e) => setSafetyAgreed(e.target.checked)}
                  className="accent-[#FC8019]"
                />
                I accept the Campus Runner Food-Safety &amp; Tamper-Seal Agreement
              </label>
              <Button type="submit">Submit Runner Application</Button>
            </form>
          </Card>
        </div>
      </PortalLayout>
    );
  }

  if (profile.verificationStatus !== 'VERIFIED') {
    return (
      <PortalLayout portal="runner">
        <Card className="border-amber-200 bg-amber-50/40">
          <CardHeader>
            <div>
              <CardTitle className="flex items-center gap-2 text-amber-900">
                <Lock className="h-5 w-5 text-amber-600" />
                Runner Access Disabled ({profile.verificationStatus})
              </CardTitle>
              <CardDescription>
                Student ID: {profile.studentIdNumber}. An Admin must approve your application
                before you can go online or claim gate deliveries.
              </CardDescription>
            </div>
          </CardHeader>
        </Card>
      </PortalLayout>
    );
  }

  const activeDeliveries = myTasks.filter((t) =>
    ['ACCEPTED', 'COLLECTED', 'OUT_FOR_DELIVERY'].includes(t.status)
  );

  return (
    <PortalLayout portal="runner">
      <div className="space-y-6">
        <section className="animate-fade-in-up relative overflow-hidden rounded-3xl border border-[#F0E5DE] bg-white p-6 shadow-sm sm:p-7">
          <div className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-[#FFEDE3]" />
          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div>
              <Badge variant={profile.isOnline ? 'emerald' : 'neutral'} dot>
                {profile.isOnline ? 'ONLINE · ACCEPTING TASKS' : 'OFFLINE'}
              </Badge>
              <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#252525] sm:text-3xl">
                Campus Runner Console
              </h1>
              <p className="mt-1 text-sm text-[#777777]">
                Claim gate-to-hostel handoffs, verify 2-stage OTPs, and track payouts.
              </p>
            </div>
            <Button
              variant={profile.isOnline ? 'outline' : 'emerald'}
              leftIcon={Bike}
              onClick={async () => {
                await runnerService.toggleAvailability(!profile.isOnline);
                toast.info('Availability Updated', !profile.isOnline ? 'You are now Online' : 'You are now Offline');
                await loadRunnerData();
              }}
            >
              {profile.isOnline ? 'Go Offline' : 'Go Online'}
            </Button>
          </div>
        </section>

        <div className="grid gap-4 sm:grid-cols-3">
          <Card hover className="animate-fade-in-up stagger-1 border-emerald-200/70 bg-emerald-50/30">
            <CardDescription>Total Earnings</CardDescription>
            <CardTitle className="mt-1 text-2xl font-extrabold text-emerald-700">
              {formatINR(earningsData.totalEarnings)}
            </CardTitle>
          </Card>
          <Card hover className="animate-fade-in-up stagger-2">
            <CardDescription>Completed Trips</CardDescription>
            <CardTitle className="mt-1 text-2xl font-extrabold text-[#252525]">
              {earningsData.totalTrips}
            </CardTitle>
          </Card>
          <Card hover className="animate-fade-in-up stagger-3">
            <CardDescription>Avg Payout / Drop</CardDescription>
            <CardTitle className="mt-1 text-2xl font-extrabold text-[#FF5200]">
              {formatINR(earningsData.averagePayout)}
            </CardTitle>
          </Card>
        </div>

        {/* Segmented Runner Section Tabs */}
        <div className="flex flex-wrap gap-1.5 rounded-2xl border border-[#F0E5DE] bg-white p-1.5 shadow-xs">
          {[
            { id: 'offers', label: `Open Offers (${availableTasks.length})` },
            { id: 'active', label: `Active Deliveries (${activeDeliveries.length})` },
            { id: 'earnings', label: `Earnings & Trips (${earningsData.totalTrips})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                activeTab === tab.id
                  ? 'bg-[#FF5200] text-white shadow-sm shadow-[#FF5200]/20'
                  : 'text-[#777777] hover:bg-[#FFEDE3]/60 hover:text-[#252525]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'offers' && (
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Available Gate Pickups ({availableTasks.length})</CardTitle>
              <CardDescription>Atomic claiming prevents double-assignment</CardDescription>
            </div>
          </CardHeader>
          {availableTasks.length === 0 ? (
            <EmptyState
              icon={Bike}
              title="No Gate Tasks Available"
              description="Orders waiting at Main Gate will appear here in real time."
            />
          ) : (
            <div className="space-y-3">
              {availableTasks.map((task) => (
                <div
                  key={task._id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {task.orderId?.orderNumber} · {task.pickupGate} → {task.dropHostelId?.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      Payout: <strong className="text-emerald-600">{formatINR(task.payoutAmount)}</strong>
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={async () => {
                        await runnerService.rejectTask(task._id);
                        await loadRunnerData();
                      }}
                    >
                      Reject
                    </Button>
                    <Button
                      size="sm"
                      variant="emerald"
                      onClick={async () => {
                        try {
                          await runnerService.acceptTask(task._id);
                          toast.success('Task Claimed!', 'Proceed to Main Gate for OTP handover.');
                          await loadRunnerData();
                        } catch (err) {
                          toast.error('Claim Failed', err.message);
                        }
                      }}
                    >
                      Accept Task
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
        )}

        {activeTab === 'active' && (
          activeDeliveries.length === 0 ? (
            <EmptyState
              icon={Bike}
              title="No Active Deliveries"
              description="Claim an open gate pickup to start your next hostel delivery."
              actionLabel="View Open Offers"
              onAction={() => setActiveTab('offers')}
            />
          ) : (
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Active Deliveries ({activeDeliveries.length}/3)</CardTitle>
                <CardDescription>2-Stage 4-Digit OTP Verification</CardDescription>
              </div>
            </CardHeader>
            <div className="space-y-4">
              {activeDeliveries.map((task) => (
                <div key={task._id} className="rounded-2xl border border-slate-200 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold">
                      {task.orderId?.orderNumber} → {task.dropHostelId?.name} (Room{' '}
                      {task.orderId?.roomNumber || 'Lobby'})
                    </span>
                    <Badge variant="orange">{task.status}</Badge>
                  </div>

                  {task.status === 'ACCEPTED' && (
                    <div className="flex flex-wrap items-end gap-3">
                      <div className="w-44">
                        <Input
                          label="1. Gate Handover OTP"
                          placeholder="4-digit OTP"
                          value={otpInputs[task._id] || ''}
                          onChange={(e) =>
                            setOtpInputs((p) => ({ ...p, [task._id]: e.target.value }))
                          }
                        />
                      </div>
                      <label className="flex items-center gap-2 text-xs font-medium">
                        <input
                          type="checkbox"
                          checked={Boolean(safetyChecks[task._id])}
                          onChange={(e) =>
                            setSafetyChecks((p) => ({ ...p, [task._id]: e.target.checked }))
                          }
                        />
                        Food Seal Checked
                      </label>
                      <Button
                        size="sm"
                        onClick={async () => {
                          try {
                            await runnerService.verifyGateOtp(
                              task._id,
                              otpInputs[task._id],
                              Boolean(safetyChecks[task._id])
                            );
                            toast.success('Gate OTP Verified', 'Parcel collected!');
                            await loadRunnerData();
                          } catch (err) {
                            toast.error('OTP Error', err.message);
                          }
                        }}
                      >
                        Verify Gate OTP
                      </Button>
                    </div>
                  )}

                  {task.status === 'COLLECTED' && (
                    <Button
                      size="sm"
                      onClick={async () => {
                        await runnerService.markOutForHostel(task._id);
                        toast.info('Out for Hostel', 'Student notified.');
                        await loadRunnerData();
                      }}
                    >
                      Mark Out for Hostel
                    </Button>
                  )}

                  {task.status === 'OUT_FOR_DELIVERY' && (
                    <div className="flex flex-wrap items-end gap-3">
                      <div className="w-44">
                        <Input
                          label="2. Student Delivery OTP"
                          placeholder="4-digit PIN"
                          value={otpInputs[`s-${task._id}`] || ''}
                          onChange={(e) =>
                            setOtpInputs((p) => ({ ...p, [`s-${task._id}`]: e.target.value }))
                          }
                        />
                      </div>
                      <Button
                        size="sm"
                        variant="emerald"
                        leftIcon={CheckCircle2}
                        onClick={async () => {
                          try {
                            await runnerService.verifyStudentOtp(
                              task._id,
                              otpInputs[`s-${task._id}`]
                            );
                            toast.success('Delivered!', `Earned ${formatINR(task.payoutAmount)}`);
                            await loadRunnerData();
                          } catch (err) {
                            toast.error('PIN Error', err.message);
                          }
                        }}
                      >
                        Complete &amp; Credit Payout
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>
          )
        )}

        {activeTab === 'earnings' && (
        <Card>
          <CardHeader>
            <div>
              <CardTitle className="flex items-center gap-2">
                <Wallet className="h-5 w-5 text-emerald-600" />
                Earnings &amp; Trip History
              </CardTitle>
              <CardDescription>Filter payouts by date range</CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
              />
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
              />
            </div>
          </CardHeader>
          <Table
            columns={[
              { key: 'order', header: 'Order #', render: (r) => <span className="font-bold">{r.orderId?.orderNumber || '-'}</span> },
              { key: 'hostel', header: 'Drop Hostel', render: (r) => r.assignmentId?.dropHostelId?.name || '-' },
              { key: 'status', header: 'Status', render: (r) => <Badge variant="emerald">{r.status}</Badge> },
              { key: 'amount', header: 'Payout', align: 'right', render: (r) => <span className="font-bold text-emerald-600">{formatINR(r.amount)}</span> },
            ]}
            data={earningsData.earnings || []}
            keyField="_id"
          />
        </Card>
        )}
      </div>
    </PortalLayout>
  );
}
