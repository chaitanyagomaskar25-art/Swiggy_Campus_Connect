export default function Card({
  children,
  className = '',
  hover = false,
  padding = 'p-5 sm:p-6',
  ...props
}) {
  const hasCustomBg = /\bbg-/.test(className);
  const hasCustomBorder = /\bborder-(?!t-|b-|l-|r-|x-|y-)/.test(className);

  return (
    <div
      className={`rounded-2xl border shadow-[0_2px_12px_-4px_rgba(37,37,37,0.06)] transition-all duration-200 ${
        hasCustomBorder ? '' : 'border-[#F0E5DE]'
      } ${hasCustomBg ? '' : 'bg-white text-[#252525]'} ${
        hover
          ? 'hover:-translate-y-0.5 hover:border-[#FF5200]/35 hover:shadow-[0_12px_28px_-10px_rgba(255,82,0,0.14)]'
          : ''
      } ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '' }) {
  return <div className={`mb-4 flex items-start justify-between gap-3 ${className}`}>{children}</div>;
}

export function CardTitle({ children, className = '' }) {
  return <h3 className={`text-base font-bold text-[#252525] ${className}`}>{children}</h3>;
}

export function CardDescription({ children, className = '' }) {
  return <p className={`mt-0.5 text-xs text-[#777777] ${className}`}>{children}</p>;
}
