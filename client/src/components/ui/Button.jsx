import { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary:
    'bg-[#FF5200] text-white shadow-sm shadow-[#FF5200]/20 hover:bg-[#E64900] hover:shadow-md hover:shadow-[#FF5200]/25 focus-visible:ring-[#FF5200]',
  dark:
    'bg-[#252525] text-white shadow-sm hover:bg-[#141414] focus-visible:ring-[#252525]',
  secondary:
    'bg-[#FFEDE3] text-[#C73F00] border border-[#F0E5DE] hover:bg-[#FFDCC8] focus-visible:ring-[#FF5200]',
  outline:
    'bg-white text-[#252525] border border-[#F0E5DE] hover:bg-[#FFF8F4] hover:border-[#FF5200]/40 focus-visible:ring-[#FF5200]',
  darkOutline:
    'bg-white/10 text-white border border-white/25 hover:bg-white/20 focus-visible:ring-white/40',
  ghost:
    'bg-transparent text-[#777777] hover:bg-[#FFEDE3]/70 hover:text-[#252525] focus-visible:ring-[#FF5200]',
  emerald:
    'bg-emerald-600 text-white shadow-sm shadow-emerald-600/20 hover:bg-emerald-700 focus-visible:ring-emerald-500',
  danger:
    'bg-rose-600 text-white shadow-sm shadow-rose-600/20 hover:bg-rose-700 focus-visible:ring-rose-500',
};

const SIZES = {
  sm: 'h-8 px-3 text-xs rounded-xl gap-1.5',
  md: 'h-10 px-4 text-sm rounded-xl gap-2',
  lg: 'h-11 px-5 text-sm rounded-xl gap-2',
};

const Button = forwardRef(function Button(
  {
    children,
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    leftIcon: LeftIcon = null,
    rightIcon: RightIcon = null,
    className = '',
    type = 'button',
    ...props
  },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-semibold transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-55 ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        LeftIcon && <LeftIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
      )}
      {children}
      {!loading && RightIcon && <RightIcon className="h-4 w-4 shrink-0" aria-hidden="true" />}
    </button>
  );
});

export default Button;
