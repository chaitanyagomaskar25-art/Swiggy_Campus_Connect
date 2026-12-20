const BADGE_VARIANTS = {
  orange: 'bg-[#FFEDE3] text-[#C73F00] border-[#F6D3BF]',
  slate: 'bg-[#252525] text-white border-[#252525]',
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  amber: 'bg-amber-50 text-amber-800 border-amber-200/80',
  rose: 'bg-rose-50 text-rose-700 border-rose-200/80',
  neutral: 'bg-[#FFF8F4] text-[#777777] border-[#F0E5DE]',
};

const DOT_COLORS = {
  orange: 'bg-[#FF5200]',
  slate: 'bg-white',
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  rose: 'bg-rose-500',
  neutral: 'bg-[#777777]',
};

export default function Badge({
  children,
  variant = 'neutral',
  dot = false,
  className = '',
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight ${BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral} ${className}`}
    >
      {dot && (
        <span
          className={`h-1.5 w-1.5 rounded-full ${DOT_COLORS[variant] || DOT_COLORS.neutral}`}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}
