import { Link } from 'react-router-dom';

export default function StatCard({
  label,
  value,
  icon: Icon = null,
  helper = '',
  to = null,
  valueClassName = 'text-[#252525]',
}) {
  const inner = (
    <div className="h-full rounded-2xl border border-[#F0E5DE] bg-white p-4 shadow-[0_2px_10px_-4px_rgba(37,37,37,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FF5200]/35 hover:shadow-[0_10px_24px_-10px_rgba(255,82,0,0.12)]">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#777777]">{label}</span>
        {Icon && (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FFEDE3] text-[#FF5200]">
            <Icon className="h-4 w-4" />
          </span>
        )}
      </div>
      <p className={`mt-2 text-2xl font-extrabold tracking-tight ${valueClassName}`}>{value}</p>
      {helper && <p className="mt-1 text-[11px] font-medium text-[#777777]">{helper}</p>}
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="block h-full">
        {inner}
      </Link>
    );
  }
  return inner;
}
