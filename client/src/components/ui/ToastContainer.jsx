import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { clearToasts, removeToast } from '../../store/toastSlice';

const TOAST_STYLES = {
  success: {
    container: 'border-emerald-200 bg-white text-slate-900',
    icon: <CheckCircle2 className="h-5 w-5 text-emerald-500" />,
    bar: 'bg-emerald-500',
  },
  warning: {
    container: 'border-amber-200 bg-white text-slate-900',
    icon: <AlertTriangle className="h-5 w-5 text-amber-500" />,
    bar: 'bg-amber-500',
  },
  error: {
    container: 'border-rose-200 bg-white text-slate-900',
    icon: <XCircle className="h-5 w-5 text-rose-500" />,
    bar: 'bg-rose-500',
  },
  info: {
    container: 'border-orange-200 bg-white text-slate-900',
    icon: <Info className="h-5 w-5 text-[#FC8019]" />,
    bar: 'bg-[#FC8019]',
  },
};

function ToastItem({ toast, onDismiss }) {
  useEffect(() => {
    if (!toast.duration) return undefined;
    const timer = setTimeout(() => onDismiss(toast.id), toast.duration);
    return () => clearTimeout(timer);
  }, [toast.id, toast.duration, onDismiss]);

  const style = TOAST_STYLES[toast.variant] || TOAST_STYLES.info;

  return (
    <div
      role="status"
      className={`animate-slide-in-right relative flex w-full max-w-sm items-start gap-3 overflow-hidden rounded-2xl border p-4 shadow-lg ${style.container}`}
    >
      <span className={`absolute inset-y-0 left-0 w-1 ${style.bar}`} aria-hidden="true" />
      <div className="mt-0.5 shrink-0">{style.icon}</div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-900">{toast.title}</p>
        {toast.description && <p className="mt-0.5 text-xs text-slate-500">{toast.description}</p>}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
        title="Dismiss notification"
        className="rounded-lg bg-slate-100/80 p-1.5 text-slate-500 transition-colors hover:bg-rose-100 hover:text-rose-600"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export default function ToastContainer() {
  const dispatch = useDispatch();
  const toasts = useSelector((state) => state.toast.items);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 top-20 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2.5 sm:right-6"
    >
      {toasts.length > 1 && (
        <div className="pointer-events-auto flex justify-end">
          <button
            type="button"
            onClick={() => dispatch(clearToasts())}
            className="rounded-full border border-slate-200 bg-white/95 px-3 py-1 text-[11px] font-bold text-slate-600 shadow-sm backdrop-blur-xs transition-colors hover:bg-rose-50 hover:text-rose-600"
          >
            Clear all ({toasts.length})
          </button>
        </div>
      )}
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto">
          <ToastItem toast={toast} onDismiss={(id) => dispatch(removeToast(id))} />
        </div>
      ))}
    </div>
  );
}
