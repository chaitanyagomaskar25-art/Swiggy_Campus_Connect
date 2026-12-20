export function Skeleton({ className = 'h-4 w-full' }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-lg bg-[#F0E5DE]/80 ${className}`}
    />
  );
}

export function SkeletonCard() {
  return (
    <div className="rounded-2xl border border-[#F0E5DE] bg-white p-5 shadow-[0_2px_12px_-4px_rgba(37,37,37,0.05)]">
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-5 w-1/3" />
        <Skeleton className="h-5 w-16 rounded-full" />
      </div>
      <Skeleton className="mt-3 h-3.5 w-2/3" />
      <Skeleton className="mt-2 h-3.5 w-1/2" />
      <div className="mt-5 flex gap-2">
        <Skeleton className="h-9 w-24 rounded-xl" />
        <Skeleton className="h-9 w-24 rounded-xl" />
      </div>
    </div>
  );
}

export function SkeletonTableRows({ rows = 4, cols = 4 }) {
  return Array.from({ length: rows }).map((_, rowIdx) => (
    <tr key={rowIdx} className="border-b border-[#F5EDE7]">
      {Array.from({ length: cols }).map((__, colIdx) => (
        <td key={colIdx} className="px-4 py-3.5">
          <Skeleton className="h-4 w-full max-w-[140px]" />
        </td>
      ))}
    </tr>
  ));
}

export default Skeleton;
