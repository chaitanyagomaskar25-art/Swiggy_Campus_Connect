import Button from './Button';

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#E6D4C8] bg-white px-6 py-12 text-center ${className}`}
    >
      {Icon && (
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFEDE3] text-[#FF5200]">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </div>
      )}
      <h3 className="text-base font-bold text-[#252525]">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-[#777777]">{description}</p>}
      {actionLabel && onAction && (
        <Button onClick={onAction} variant="primary" size="sm" className="mt-4">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
