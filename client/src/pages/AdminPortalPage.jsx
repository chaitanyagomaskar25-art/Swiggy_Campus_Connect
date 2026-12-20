import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Bell,
  Building2,
  Check,
  RefreshCw,
  ShieldCheck,
  Store,
  Trash2,
  Users,
  X,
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
  SkeletonCard,
  Table,
} from '../components/ui';
import * as adminService from '../services/adminService';
import * as delayShieldService from '../services/delayShieldService';
import { formatINR } from '../utils/formatters';
import { useToast } from '../hooks/useToast';

const TABS = [
  { id: 'analytics', label: 'Pilot Analytics' },
  { id: 'verifications', label: 'Verifications' },
  { id: 'config', label: 'Colleges & Config' },
  { id: 'catalog', label: 'Restaurants & Anti-Crave' },
  { id: 'monitoring', label: 'Pools & Crave-Match' },
  { id: 'simulator', label: 'Order Simulator' },
  { id: 'delayshield', label: 'DelayShield & Audit' },
];

export default function AdminPortalPage() {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('analytics');
  const [loading, setLoading] = useState(true);

  const [analytics, setAnalytics] = useState(null);
  const [students, setStudents] = useState([]);
  const [runners, setRunners] = useState([]);
  const [studentQuery, setStudentQuery] = useState('');
  const [collegesData, setCollegesData] = useState({ colleges: [], hostels: [], configs: [] });
  const [restaurants, setRestaurants] = useState([]);
  const [foodsData, setFoodsData] = useState({ foods: [], pagination: { page: 1, totalPages: 1 } });
  const [foodPage, setFoodPage] = useState(1);
  const [foodQuery, setFoodQuery] = useState('');
  const [monitoring, setMonitoring] = useState({ pools: [], rooms: [] });
  const [orders, setOrders] = useState([]);
  const [validTransitions, setValidTransitions] = useState({});
  const [tickets, setTickets] = useState([]);
  const [auditData, setAuditData] = useState({ notifications: [], auditLogs: [] });

  // Forms & Confirmation Modal
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [newCollege, setNewCollege] = useState({ name: '', code: '', city: '', state: '', gates: 'Main Gate' });
  const [newHostel, setNewHostel] = useState({ collegeId: '', name: '', code: '' });
  const [configEdit, setConfigEdit] = useState({});
  const [newRest, setNewRest] = useState({ name: '', cuisineTags: 'North Indian', prepTimeMinutes: '20' });
  const [newFood, setNewFood] = useState({ restaurantId: '', name: '', price: '149', ingredientsList: 'Rice, Dal' });
  const [broadcast, setBroadcast] = useState({ title: '', message: '' });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [
        ana,
        verifs,
        colData,
        rests,
        foods,
        mon,
        ordData,
        tktList,
        aud,
      ] = await Promise.all([
        adminService.getAnalytics(),
        adminService.getVerifications({ q: studentQuery || undefined }),
        adminService.getCollegesAndHostels(),
        adminService.getAdminRestaurants(),
        adminService.getAdminFoods({ page: foodPage, limit: 8, q: foodQuery || undefined }),
        adminService.getMonitoring(),
        adminService.getAdminOrders(),
        delayShieldService.getAdminTickets(),
        adminService.getAuditAndNotifications(),
      ]);
      setAnalytics(ana);
      setStudents(verifs.students || []);
      setRunners(verifs.runners || []);
      setCollegesData(colData);
      if (colData.colleges?.[0]) {
        const cid = colData.colleges[0]._id;
        setNewHostel((p) => (p.collegeId ? p : { ...p, collegeId: cid }));
        const cfg = (colData.configs || []).find((c) => c.collegeId === cid) || {};
        setConfigEdit({
          collegeId: cid,
          poolWindowMinutes: cfg.poolWindowMinutes ?? 15,
          baseDeliveryFee: cfg.baseDeliveryFee ?? 40,
          discountedDeliveryFee: cfg.discountedDeliveryFee ?? 15,
          runnerMinPayout: cfg.runnerMinPayout ?? 15,
          runnerMaxPayout: cfg.runnerMaxPayout ?? 20,
          delayThresholdMinutes: cfg.delayThresholdMinutes ?? 15,
          operatingStartHour: cfg.operatingStartHour ?? 0,
          operatingEndHour: cfg.operatingEndHour ?? 24,
          gates: (colData.colleges[0].gates || []).join(', '),
        });
      }
      setRestaurants(rests || []);
      if (rests?.[0]) {
        setNewFood((p) => (p.restaurantId ? p : { ...p, restaurantId: rests[0]._id }));
      }
      setFoodsData(foods);
      setMonitoring(mon);
      setOrders(ordData.orders || []);
      setValidTransitions(ordData.validTransitions || {});
      setTickets(tktList || []);
      setAuditData(aud);
    } catch (err) {
      toast.error('Admin Load Error', err.message);
    } finally {
      setLoading(false);
    }
  }, [studentQuery, foodPage, foodQuery, toast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const askConfirm = (title, description, onConfirm) => {
    setConfirmDialog({ title, description, onConfirm });
  };

  return (
    <PortalLayout portal="admin">
      <div className="space-y-6">
        <section className="animate-fade-in-up relative overflow-hidden rounded-3xl border border-[#F0E5DE] bg-white p-6 shadow-sm sm:p-7">
          <div className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-[#FFEDE3]" />
          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div>
              <Badge variant="orange" dot>
                Admin Command Center
              </Badge>
              <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#252525] sm:text-3xl">
                Campus Operations &amp; Configuration
              </h1>
              <p className="mt-1 text-sm text-[#777777]">
                Manage verifications, campus config, live pools, simulator, and DelayShield claims.
              </p>
            </div>
            <Button variant="outline" size="sm" leftIcon={RefreshCw} onClick={loadAll}>
              Refresh All
            </Button>
          </div>
        </section>

        <div className="animate-fade-in-up stagger-1 flex flex-wrap gap-1.5 rounded-2xl border border-[#F0E5DE] bg-white p-1.5 shadow-xs">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-all duration-150 ${
                activeTab === t.id
                  ? 'bg-[#FF5200] text-white shadow-sm shadow-[#FF5200]/20'
                  : 'text-[#777777] hover:bg-[#FFEDE3]/70 hover:text-[#252525]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading && !analytics ? (
          <SkeletonCard />
        ) : (
          <>
            {activeTab === 'analytics' && analytics && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card><CardDescription>Total Orders</CardDescription><CardTitle className="mt-1 text-2xl">{analytics.totalOrders}</CardTitle></Card>
                <Card><CardDescription>Pool + Match Adoption</CardDescription><CardTitle className="mt-1 text-2xl text-[#FC8019]">{analytics.poolAdoptionPct}%</CardTitle></Card>
                <Card><CardDescription>DelayShield SLA Compliance</CardDescription><CardTitle className="mt-1 text-2xl text-emerald-600">{analytics.slaCompliancePct}%</CardTitle></Card>
                <Card><CardDescription>Runner Payouts</CardDescription><CardTitle className="mt-1 text-2xl">{formatINR(analytics.runnerPayoutTotal)}</CardTitle></Card>
                <Card><CardDescription>Verified Students</CardDescription><CardTitle className="mt-1 text-2xl">{analytics.verifiedStudents}/{analytics.totalStudents}</CardTitle></Card>
                <Card><CardDescription>Verified Runners</CardDescription><CardTitle className="mt-1 text-2xl">{analytics.verifiedRunners}</CardTitle></Card>
                <Card><CardDescription>Active Pools / Rooms</CardDescription><CardTitle className="mt-1 text-2xl">{analytics.activePools} / {analytics.activeRooms}</CardTitle></Card>
                <Card><CardDescription>Compensation Credited</CardDescription><CardTitle className="mt-1 text-2xl text-amber-600">{formatINR(analytics.compensationTotal)}</CardTitle></Card>
              </div>
            )}

            {activeTab === 'verifications' && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <div><CardTitle className="flex items-center gap-2"><Users className="h-4 w-4 text-[#FC8019]" />Student Verifications</CardTitle></div>
                    <div className="w-60"><Input placeholder="Search student..." value={studentQuery} onChange={(e) => setStudentQuery(e.target.value)} /></div>
                  </CardHeader>
                  <Table
                    columns={[
                      { key: 'name', header: 'Name', render: (r) => <span className="font-bold">{r.name}</span> },
                      { key: 'email', header: 'Email' },
                      { key: 'status', header: 'Status', render: (r) => <Badge variant={r.collegeVerificationStatus === 'VERIFIED' ? 'emerald' : 'amber'}>{r.collegeVerificationStatus}</Badge> },
                      {
                        key: 'actions', header: 'Actions', align: 'right',
                        render: (r) => (
                          <div className="flex justify-end gap-2">
                            <Button size="sm" variant="emerald" leftIcon={Check} onClick={async () => { await adminService.reviewStudentVerification(r._id, 'VERIFIED'); toast.success('Approved', r.name); loadAll(); }}>Approve</Button>
                            <Button size="sm" variant="danger" leftIcon={X} onClick={() => askConfirm('Reject Student?', `Reject ${r.name}?`, async () => { await adminService.reviewStudentVerification(r._id, 'REJECTED'); loadAll(); })}>Reject</Button>
                          </div>
                        ),
                      },
                    ]}
                    data={students}
                    keyField="_id"
                  />
                </Card>

                <Card>
                  <CardHeader><CardTitle>Runner Approvals</CardTitle></CardHeader>
                  <Table
                    columns={[
                      { key: 'name', header: 'Runner', render: (r) => <span className="font-bold">{r.userId?.name}</span> },
                      { key: 'studentIdNumber', header: 'Student ID' },
                      { key: 'status', header: 'Status', render: (r) => <Badge variant={r.verificationStatus === 'VERIFIED' ? 'emerald' : 'amber'}>{r.verificationStatus}</Badge> },
                      {
                        key: 'actions', header: 'Actions', align: 'right',
                        render: (r) => (
                          <div className="flex justify-end gap-2">
                            <Button size="sm" variant="emerald" onClick={async () => { await adminService.reviewRunnerVerification(r._id, 'VERIFIED'); toast.success('Runner Approved', r.studentIdNumber); loadAll(); }}>Approve</Button>
                            <Button size="sm" variant="danger" onClick={() => askConfirm('Reject Runner?', `Reject ${r.studentIdNumber}?`, async () => { await adminService.reviewRunnerVerification(r._id, 'REJECTED'); loadAll(); })}>Reject</Button>
                          </div>
                        ),
                      },
                    ]}
                    data={runners}
                    keyField="_id"
                  />
                </Card>
              </div>
            )}

            {activeTab === 'config' && (
              <div className="space-y-6">
                <Card>
                  <CardHeader><CardTitle className="flex items-center gap-2"><Building2 className="h-4 w-4 text-[#FC8019]" />Gates, Operating Hours, Pool Fees, Runner Payout &amp; SLA Config</CardTitle></CardHeader>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      await adminService.updateCampusConfig(configEdit.collegeId, configEdit);
                      toast.success('Config Saved', 'Campus configuration updated in MongoDB.');
                      loadAll();
                    }}
                    className="grid gap-4 sm:grid-cols-3"
                  >
                    <Input label="Pool Window (mins)" type="number" value={configEdit.poolWindowMinutes || 15} onChange={(e) => setConfigEdit((p) => ({ ...p, poolWindowMinutes: e.target.value }))} />
                    <Input label="Base Delivery Fee (₹)" type="number" value={configEdit.baseDeliveryFee || 40} onChange={(e) => setConfigEdit((p) => ({ ...p, baseDeliveryFee: e.target.value }))} />
                    <Input label="Delay Threshold (mins)" type="number" value={configEdit.delayThresholdMinutes || 15} onChange={(e) => setConfigEdit((p) => ({ ...p, delayThresholdMinutes: e.target.value }))} />
                    <Input label="Runner Min Payout (₹)" type="number" value={configEdit.runnerMinPayout || 15} onChange={(e) => setConfigEdit((p) => ({ ...p, runnerMinPayout: e.target.value }))} />
                    <Input label="Runner Max Payout (₹)" type="number" value={configEdit.runnerMaxPayout || 20} onChange={(e) => setConfigEdit((p) => ({ ...p, runnerMaxPayout: e.target.value }))} />
                    <Input label="Operating Hours (Start-End)" value={`${configEdit.operatingStartHour ?? 0}-${configEdit.operatingEndHour ?? 24}`} onChange={(e) => { const [s, end] = e.target.value.split('-'); setConfigEdit((p) => ({ ...p, operatingStartHour: s || 0, operatingEndHour: end || 24 })); }} />
                    <div className="sm:col-span-2"><Input label="Campus Gates (comma separated)" value={configEdit.gates || ''} onChange={(e) => setConfigEdit((p) => ({ ...p, gates: e.target.value }))} /></div>
                    <div className="flex items-end"><Button type="submit" className="w-full">Save Configuration</Button></div>
                  </form>
                </Card>

                <div className="grid gap-6 lg:grid-cols-2">
                  <Card>
                    <CardHeader><CardTitle>Colleges ({collegesData.colleges.length})</CardTitle></CardHeader>
                    <form onSubmit={async (e) => { e.preventDefault(); await adminService.createCollege(newCollege); setNewCollege({ name: '', code: '', city: '', state: '', gates: 'Main Gate' }); toast.success('College Added', 'Saved.'); loadAll(); }} className="mb-4 grid gap-2 sm:grid-cols-2">
                      <Input placeholder="College Name" required value={newCollege.name} onChange={(e) => setNewCollege((p) => ({ ...p, name: e.target.value }))} />
                      <Input placeholder="Code (e.g. IITB)" required value={newCollege.code} onChange={(e) => setNewCollege((p) => ({ ...p, code: e.target.value }))} />
                      <Input placeholder="City" required value={newCollege.city} onChange={(e) => setNewCollege((p) => ({ ...p, city: e.target.value }))} />
                      <Input placeholder="State" required value={newCollege.state} onChange={(e) => setNewCollege((p) => ({ ...p, state: e.target.value }))} />
                      <Button type="submit" size="sm">Add College</Button>
                    </form>
                    <div className="space-y-2">
                      {collegesData.colleges.map((c) => (
                        <div key={c._id} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs">
                          <span><strong>{c.name}</strong> ({c.code}) · {c.city}</span>
                          <button type="button" onClick={() => askConfirm('Delete College?', `Delete ${c.name}?`, async () => { await adminService.deleteCollege(c._id); loadAll(); })} className="text-rose-600 hover:underline"><Trash2 className="h-3.5 w-3.5" /></button>
                        </div>
                      ))}
                    </div>
                  </Card>

                  <Card>
                    <CardHeader><CardTitle>Hostels ({collegesData.hostels.length})</CardTitle></CardHeader>
                    <form onSubmit={async (e) => { e.preventDefault(); await adminService.createHostel(newHostel); setNewHostel((p) => ({ ...p, name: '', code: '' })); toast.success('Hostel Added', 'Saved.'); loadAll(); }} className="mb-4 grid gap-2 sm:grid-cols-3">
                      <Select value={newHostel.collegeId} onChange={(e) => setNewHostel((p) => ({ ...p, collegeId: e.target.value }))}>
                        {collegesData.colleges.map((c) => <option key={c._id} value={c._id}>{c.code}</option>)}
                      </Select>
                      <Input placeholder="Hostel Name" required value={newHostel.name} onChange={(e) => setNewHostel((p) => ({ ...p, name: e.target.value }))} />
                      <Input placeholder="Code" required value={newHostel.code} onChange={(e) => setNewHostel((p) => ({ ...p, code: e.target.value }))} />
                      <Button type="submit" size="sm">Add Hostel</Button>
                    </form>
                    <div className="space-y-2">
                      {collegesData.hostels.map((h) => (
                        <div key={h._id} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs">
                          <span><strong>{h.name}</strong> ({h.code})</span>
                          <button type="button" onClick={() => askConfirm('Delete Hostel?', `Delete ${h.name}?`, async () => { await adminService.deleteHostel(h._id); loadAll(); })} className="text-rose-600"><Trash2 className="h-3.5 w-3.5" /></button>
                        </div>
                      ))}
                    </div>
                  </Card>
                </div>
              </div>
            )}

            {activeTab === 'catalog' && (
              <div className="space-y-6">
                <Card>
                  <CardHeader><CardTitle className="flex items-center gap-2"><Store className="h-4 w-4 text-[#FC8019]" />Restaurants ({restaurants.length})</CardTitle></CardHeader>
                  <form onSubmit={async (e) => { e.preventDefault(); await adminService.createRestaurant(newRest); setNewRest({ name: '', cuisineTags: 'North Indian', prepTimeMinutes: '20' }); toast.success('Restaurant Created', 'Added to campus.'); loadAll(); }} className="mb-4 grid gap-2 sm:grid-cols-4">
                    <Input placeholder="Restaurant Name" required value={newRest.name} onChange={(e) => setNewRest((p) => ({ ...p, name: e.target.value }))} />
                    <Input placeholder="Cuisines" value={newRest.cuisineTags} onChange={(e) => setNewRest((p) => ({ ...p, cuisineTags: e.target.value }))} />
                    <Input placeholder="Prep Mins" type="number" value={newRest.prepTimeMinutes} onChange={(e) => setNewRest((p) => ({ ...p, prepTimeMinutes: e.target.value }))} />
                    <Button type="submit" size="sm">Add Restaurant</Button>
                  </form>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {restaurants.map((r) => (
                      <div key={r._id} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs">
                        <span><strong>{r.name}</strong> · {(r.cuisineTags || []).join(', ')}</span>
                        <button type="button" onClick={() => askConfirm('Delete Restaurant?', `Delete ${r.name}?`, async () => { await adminService.deleteRestaurant(r._id); loadAll(); })} className="text-rose-600"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card>
                  <CardHeader>
                    <div><CardTitle>Food Items &amp; Anti-Crave Attribute Management</CardTitle></div>
                    <div className="w-60"><Input placeholder="Search dishes..." value={foodQuery} onChange={(e) => { setFoodQuery(e.target.value); setFoodPage(1); }} /></div>
                  </CardHeader>
                  <form onSubmit={async (e) => { e.preventDefault(); await adminService.createFoodItem(newFood); setNewFood((p) => ({ ...p, name: '' })); toast.success('Dish Created', 'Added to menu.'); loadAll(); }} className="mb-4 grid gap-2 sm:grid-cols-5">
                    <Select value={newFood.restaurantId} onChange={(e) => setNewFood((p) => ({ ...p, restaurantId: e.target.value }))}>
                      {restaurants.map((r) => <option key={r._id} value={r._id}>{r.name}</option>)}
                    </Select>
                    <Input placeholder="Dish Name" required value={newFood.name} onChange={(e) => setNewFood((p) => ({ ...p, name: e.target.value }))} />
                    <Input placeholder="Price" type="number" required value={newFood.price} onChange={(e) => setNewFood((p) => ({ ...p, price: e.target.value }))} />
                    <Input placeholder="Ingredients (comma)" value={newFood.ingredientsList} onChange={(e) => setNewFood((p) => ({ ...p, ingredientsList: e.target.value }))} />
                    <Button type="submit" size="sm">Add Dish</Button>
                  </form>

                  <Table
                    columns={[
                      { key: 'name', header: 'Dish', render: (r) => <span className="font-bold">{r.name}</span> },
                      { key: 'price', header: 'Price', render: (r) => formatINR(r.price) },
                      { key: 'completeness', header: 'Verification', render: (r) => <Badge variant={r.dataCompleteness === 'VERIFIED' ? 'emerald' : 'amber'}>{r.dataCompleteness}</Badge> },
                      {
                        key: 'flags', header: 'Anti-Crave Toggles',
                        render: (r) => (
                          <div className="flex flex-wrap gap-1">
                            {['isDeepFried', 'isHeavyGravy', 'isExtraSpicy', 'containsMaida'].map((flag) => (
                              <button
                                key={flag}
                                type="button"
                                onClick={async () => { await adminService.updateFoodItem(r._id, { [flag]: !r[flag] }); loadAll(); }}
                                className={`rounded px-2 py-0.5 text-[10px] font-semibold ${r[flag] ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-500'}`}
                              >
                                {flag.replace('is', '').replace('contains', '')}
                              </button>
                            ))}
                          </div>
                        ),
                      },
                      {
                        key: 'del', header: '', align: 'right',
                        render: (r) => <Button size="sm" variant="danger" onClick={() => askConfirm('Delete Dish?', `Delete ${r.name}?`, async () => { await adminService.deleteFoodItem(r._id); loadAll(); })}>Delete</Button>,
                      },
                    ]}
                    data={foodsData.foods || []}
                    keyField="_id"
                  />
                  {foodsData.pagination?.totalPages > 1 && (
                    <div className="mt-4 flex justify-center gap-2">
                      <Button size="sm" variant="outline" disabled={foodPage <= 1} onClick={() => setFoodPage((p) => p - 1)}>Prev</Button>
                      <span className="self-center text-xs">{foodPage}/{foodsData.pagination.totalPages}</span>
                      <Button size="sm" variant="outline" disabled={foodPage >= foodsData.pagination.totalPages} onClick={() => setFoodPage((p) => p + 1)}>Next</Button>
                    </div>
                  )}
                </Card>
              </div>
            )}

            {activeTab === 'monitoring' && (
              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader><CardTitle>Campus Pools ({monitoring.pools.length})</CardTitle></CardHeader>
                  <Table
                    columns={[
                      { key: 'poolCode', header: 'Code', render: (r) => <span className="font-bold">{r.poolCode}</span> },
                      { key: 'restaurant', header: 'Restaurant', render: (r) => r.restaurantId?.name || '-' },
                      { key: 'status', header: 'Status', render: (r) => <Badge variant="orange">{r.status}</Badge> },
                    ]}
                    data={monitoring.pools}
                    keyField="_id"
                  />
                </Card>
                <Card>
                  <CardHeader><CardTitle>Crave-Match Rooms ({monitoring.rooms.length})</CardTitle></CardHeader>
                  <Table
                    columns={[
                      { key: 'roomCode', header: 'Code', render: (r) => <span className="font-bold">{r.roomCode}</span> },
                      { key: 'host', header: 'Host', render: (r) => r.hostUserId?.name || '-' },
                      { key: 'status', header: 'Status', render: (r) => <Badge variant="emerald">{r.status}</Badge> },
                    ]}
                    data={monitoring.rooms}
                    keyField="_id"
                  />
                </Card>
              </div>
            )}

            {activeTab === 'simulator' && (
              <Card>
                <CardHeader>
                  <div><CardTitle className="flex items-center gap-2"><Activity className="h-4 w-4 text-[#FC8019]" />Simulated Order &amp; Delivery Operations</CardTitle></div>
                </CardHeader>
                <Table
                  columns={[
                    { key: 'orderNumber', header: 'Order #', render: (r) => <span className="font-bold">{r.orderNumber}</span> },
                    { key: 'sourceType', header: 'Type' },
                    { key: 'status', header: 'Status', render: (r) => <Badge variant="orange">{r.status}</Badge> },
                    {
                      key: 'sim', header: 'Advance Status', align: 'right',
                      render: (r) => {
                        const nextStates = (validTransitions[r.status] || []).filter((s) => s !== 'CANCELLED');
                        return nextStates.map((next) => (
                          <Button key={next} size="sm" variant="secondary" className="ml-1" onClick={async () => { await adminService.simulateOrderStatus(r._id, next); toast.success('Simulated', `${r.orderNumber} → ${next}`); loadAll(); }}>
                            → {next}
                          </Button>
                        ));
                      },
                    },
                  ]}
                  data={orders}
                  keyField="_id"
                />
              </Card>
            )}

            {activeTab === 'delayshield' && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-600" />Complaints &amp; Compensation Queue</CardTitle>
                    <Button size="sm" variant="outline" onClick={async () => { const res = await delayShieldService.triggerSlaCheck(); toast.info('SLA Check', `Triggered ${res.triggeredCount}`); loadAll(); }}>Run SLA Check</Button>
                  </CardHeader>
                  <Table
                    columns={[
                      { key: 'ticketNumber', header: 'Ticket #', render: (r) => <span className="font-bold">{r.ticketNumber}</span> },
                      { key: 'category', header: 'Category' },
                      { key: 'status', header: 'Status', render: (r) => <Badge variant={r.status === 'RESOLVED' ? 'emerald' : 'amber'}>{r.status}</Badge> },
                      {
                        key: 'rev', header: 'Review', align: 'right',
                        render: (r) => r.status === 'HUMAN_REVIEW' ? (
                          <div className="flex justify-end gap-2">
                            <Button size="sm" variant="emerald" onClick={async () => { await delayShieldService.reviewTicket(r._id, 'APPROVE', 'Approved'); toast.success('Approved', 'Compensated.'); loadAll(); }}>Approve</Button>
                            <Button size="sm" variant="danger" onClick={() => askConfirm('Reject Claim?', `Reject ${r.ticketNumber}?`, async () => { await delayShieldService.reviewTicket(r._id, 'REJECT', 'Rejected'); loadAll(); })}>Reject</Button>
                          </div>
                        ) : <span className="text-xs text-slate-400">Closed</span>,
                      },
                    ]}
                    data={tickets}
                    keyField="_id"
                  />
                </Card>

                <div className="grid gap-6 lg:grid-cols-2">
                  <Card>
                    <CardHeader><CardTitle className="flex items-center gap-2"><Bell className="h-4 w-4 text-[#FC8019]" />Broadcast Campus Notification</CardTitle></CardHeader>
                    <form onSubmit={async (e) => { e.preventDefault(); const res = await adminService.broadcastNotification(broadcast); setBroadcast({ title: '', message: '' }); toast.success('Broadcast Sent', `Delivered to ${res.sentCount} users.`); loadAll(); }} className="space-y-3">
                      <Input placeholder="Notification Title" required value={broadcast.title} onChange={(e) => setBroadcast((p) => ({ ...p, title: e.target.value }))} />
                      <Input placeholder="Message" required value={broadcast.message} onChange={(e) => setBroadcast((p) => ({ ...p, message: e.target.value }))} />
                      <Button type="submit" size="sm">Send Broadcast</Button>
                    </form>
                  </Card>

                  <Card>
                    <CardHeader><CardTitle>Compensation Audit Logs</CardTitle></CardHeader>
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {auditData.auditLogs.map((log) => (
                        <div key={log._id} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs">
                          <span><strong>{log.action}</strong> ({log.orderNumber}) — {log.note}</span>
                          <Badge variant="neutral">{formatINR(log.amount)}</Badge>
                        </div>
                      ))}
                    </div>
                  </Card>
                </div>
              </div>
            )}
          </>
        )}

        <Modal isOpen={Boolean(confirmDialog)} onClose={() => setConfirmDialog(null)} title={confirmDialog?.title || ''}>
          <div className="space-y-4">
            <p className="text-sm text-slate-600">{confirmDialog?.description}</p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setConfirmDialog(null)}>Cancel</Button>
              <Button variant="danger" onClick={async () => { await confirmDialog.onConfirm(); setConfirmDialog(null); }}>Confirm</Button>
            </div>
          </div>
        </Modal>
      </div>
    </PortalLayout>
  );
}
