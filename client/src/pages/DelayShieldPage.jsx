import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, ShieldCheck, Upload } from 'lucide-react';
import PortalLayout from '../components/layout/PortalLayout';
import {
  Badge,
  Button,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  Select,
  SkeletonCard,
  Textarea,
} from '../components/ui';
import * as delayShieldService from '../services/delayShieldService';
import { formatINR } from '../utils/formatters';
import { useToast } from '../hooks/useToast';

export default function DelayShieldPage() {
  const { orderId } = useParams();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('DELAY');
  const [description, setDescription] = useState('');
  const [photo, setPhoto] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    if (!orderId) return;
    setLoading(true);
    try {
      const res = await delayShieldService.getOrderDelayShield(orderId);
      setData(res);
    } catch (err) {
      toast.error('DelayShield Error', err.message);
    } finally {
      setLoading(false);
    }
  }, [orderId, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('category', category);
      fd.append('description', description);
      if (photo) fd.append('photo', photo);
      const res = await delayShieldService.submitComplaint(orderId, fd);
      toast.success(
        res.ticket.status === 'RESOLVED' ? 'Auto-Resolved!' : 'Sent to Human Review',
        res.ticket.resolutionNote
      );
      setDescription('');
      setPhoto(null);
      await loadData();
    } catch (err) {
      toast.error('Complaint Error', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !data) {
    return (
      <PortalLayout portal="student">
        <SkeletonCard />
      </PortalLayout>
    );
  }

  const { order, delayEvents, tickets, compensations } = data;

  return (
    <PortalLayout portal="student">
      <div className="mx-auto max-w-3xl space-y-6 animate-fade-in-up">
        <Link
          to={`/orders/${order._id}`}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 shadow-xs ring-1 ring-slate-200 transition-colors hover:text-[#FC8019]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Order {order.orderNumber}
        </Link>

        <section className="relative overflow-hidden rounded-3xl border border-[#F0E5DE] bg-white p-6 shadow-sm sm:p-7">
          <div className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-[#FFEDE3]" />
          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div>
              <Badge variant={order.delayStatus === 'DELAYED' ? 'amber' : 'emerald'} dot>
                DelayShield: {order.delayStatus}
              </Badge>
              <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#252525] sm:text-3xl">
                {order.orderNumber}
              </h1>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-[#777777]">
                <MapPin className="h-3.5 w-3.5 text-[#FF5200]" />
                Coarse Zone: {order.coarseZoneLabel || 'Campus Main Gate Approach'}
              </p>
            </div>
            <div className="rounded-2xl border border-[#F0E5DE] bg-[#FFF8F4] px-4 py-2.5 text-right text-xs text-[#252525]">
              <p>Promised ETA: {new Date(order.promisedETA).toLocaleTimeString()}</p>
              {order.revisedETA && (
                <p className="mt-1 font-semibold text-amber-700">
                  Revised ETA: {new Date(order.revisedETA).toLocaleTimeString()}
                </p>
              )}
            </div>
          </div>
        </section>

        {delayEvents.length > 0 && (
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Verified Delay Timeline</CardTitle>
                <CardDescription>Safe status reasons without exposing personal phone or GPS</CardDescription>
              </div>
            </CardHeader>
            <div className="space-y-2">
              {delayEvents.map((ev) => (
                <div key={ev._id} className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs">
                  <div>
                    <span className="font-bold text-slate-900">{ev.safeReason}</span>
                    <span className="ml-2 text-slate-500">({ev.approximateZone})</span>
                  </div>
                  <Badge variant="amber">+{ev.delayMinutes} mins</Badge>
                </div>
              ))}
            </div>
          </Card>
        )}

        {compensations.length > 0 && (
          <Card className="border-emerald-200 bg-emerald-50/40">
            <CardHeader>
              <div>
                <CardTitle className="flex items-center gap-2 text-emerald-900">
                  <ShieldCheck className="h-5 w-5 text-emerald-600" />
                  DelayShield Compensation
                </CardTitle>
              </div>
            </CardHeader>
            <div className="space-y-2">
              {compensations.map((c) => (
                <div key={c._id} className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-emerald-900">{c.compensationType}</span>
                  <Badge variant={c.status === 'CREDITED' ? 'emerald' : 'rose'}>
                    {c.status} · {formatINR(c.amount)}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
        )}

        <Card>
          <CardHeader>
            <div>
              <CardTitle>File a DelayShield Complaint</CardTitle>
              <CardDescription>
                15–29m verified delay: ₹30 auto-coupon · 30m+ delay: Delivery fee refund + ₹40
                (Human Review)
              </CardDescription>
            </div>
          </CardHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="DELAY">Delivery Delay</option>
              <option value="DAMAGED_ITEM">Damaged Item</option>
              <option value="MISSING_ITEM">Missing Item</option>
            </Select>
            <Textarea
              label="Description"
              required
              placeholder="Describe the delay or issue..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Optional Evidence Photo (Cloudinary)
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setPhoto(e.target.files?.[0] || null)}
                className="text-xs"
              />
            </div>
            <Button type="submit" leftIcon={Upload} loading={submitting}>
              Submit DelayShield Claim
            </Button>
          </form>

          {tickets.length > 0 && (
            <div className="mt-5 space-y-2 border-t border-slate-100 pt-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Submitted Tickets
              </p>
              {tickets.map((t) => (
                <div key={t._id} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs">
                  <span>
                    <strong>{t.ticketNumber}</strong> ({t.category}) — {t.resolutionNote}
                  </span>
                  <Badge variant={t.status === 'RESOLVED' ? 'emerald' : 'amber'}>{t.status}</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </PortalLayout>
  );
}
