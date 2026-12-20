import { CheckCircle2, CircleDot, Clock, XCircle } from 'lucide-react';

const ORDER_STEPS = [
  { id: 'PLACED', label: 'Placed' },
  { id: 'PREPARING', label: 'Preparing' },
  { id: 'PARTNER_EN_ROUTE', label: 'En Route' },
  { id: 'AT_CAMPUS_GATE', label: 'At Gate' },
  { id: 'COLLECTED_BY_RUNNER', label: 'Picked Up' },
  { id: 'OUT_FOR_HOSTEL', label: 'To Hostel' },
  { id: 'DELIVERED', label: 'Delivered' },
];

export default function OrderTimeline({ status }) {
  const isCancelled = status === 'CANCELLED';
  const currentIdx = ORDER_STEPS.findIndex((s) => s.id === status);

  if (isCancelled) {
    return (
      <div className="flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700">
        <XCircle className="h-5 w-5 shrink-0" />
        This order was cancelled and refunded according to campus policy.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto pb-1">
      <div className="flex min-w-[540px] items-start justify-between gap-2">
        {ORDER_STEPS.map((step, idx) => {
          const done = currentIdx >= 0 && idx < currentIdx;
          const active = idx === currentIdx;
          const isLast = idx === ORDER_STEPS.length - 1;

          return (
            <div key={step.id} className="relative flex flex-1 flex-col items-center text-center">
              {!isLast && (
                <span
                  aria-hidden="true"
                  className={`absolute left-1/2 top-4 h-0.5 w-full ${
                    done ? 'bg-emerald-500' : 'bg-[#F0E5DE]'
                  }`}
                />
              )}
              <span
                className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 transition-all ${
                  done
                    ? 'border-emerald-500 bg-emerald-500 text-white'
                    : active
                    ? 'border-[#FF5200] bg-[#FFEDE3] text-[#FF5200] shadow-sm shadow-[#FF5200]/20'
                    : 'border-[#F0E5DE] bg-white text-[#B8A69A]'
                }`}
              >
                {done ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : active ? (
                  <CircleDot className="h-4 w-4 animate-pulse" />
                ) : (
                  <Clock className="h-3.5 w-3.5" />
                )}
              </span>
              <span
                className={`mt-2 text-[11px] font-bold leading-tight ${
                  done
                    ? 'text-emerald-700'
                    : active
                    ? 'text-[#FF5200]'
                    : 'text-[#999999]'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
