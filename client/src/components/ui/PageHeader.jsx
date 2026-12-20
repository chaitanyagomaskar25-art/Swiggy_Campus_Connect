import Badge from './Badge';

export default function PageHeader({
  badge = '',
  badgeVariant = 'orange',
  title,
  description = '',
  actions = null,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col justify-between gap-4 border-b border-[#F0E5DE] pb-5 sm:flex-row sm:items-end ${className}`}
    >
      <div className="space-y-1.5">
        {badge && (
          <Badge variant={badgeVariant} dot>
            {badge}
          </Badge>
        )}
        <h1 className="text-2xl font-extrabold tracking-tight text-[#252525] sm:text-3xl">
          {title}
        </h1>
        {description && <p className="max-w-2xl text-sm text-[#777777]">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}
