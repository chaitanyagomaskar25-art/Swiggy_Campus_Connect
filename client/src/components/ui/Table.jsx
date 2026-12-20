import { Inbox } from 'lucide-react';
import { SkeletonTableRows } from './Skeleton';
import EmptyState from './EmptyState';

export default function Table({
  columns = [],
  data = [],
  keyField = 'id',
  loading = false,
  emptyTitle = 'No records found',
  emptyDescription = 'There are no items to display right now.',
  onRowClick = null,
}) {
  if (!loading && data.length === 0) {
    return <EmptyState icon={Inbox} title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[#F0E5DE] bg-white shadow-[0_2px_12px_-4px_rgba(37,37,37,0.05)]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#F0E5DE] bg-[#FFF8F4] text-xs font-bold uppercase tracking-wider text-[#777777]">
              {columns.map((col) => (
                <th key={col.key} className={`px-4 py-3 ${col.align === 'right' ? 'text-right' : ''}`}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5EDE7]">
            {loading ? (
              <SkeletonTableRows rows={4} cols={columns.length || 4} />
            ) : (
              data.map((row, index) => (
                <tr
                  key={row[keyField] ?? index}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={`transition-colors hover:bg-[#FFF8F4] ${
                    onRowClick ? 'cursor-pointer' : ''
                  }`}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`px-4 py-3.5 text-[#252525] ${
                        col.align === 'right' ? 'text-right' : ''
                      }`}
                    >
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
