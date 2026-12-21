import { EmptyState, ErrorState, LoadingState } from './StateView'

export default function Table({
  columns = [],
  data = [],
  rowKey = 'id',
  loading = false,
  error = null,
  onRetry,
  emptyTitle,
  emptyMessage,
  onRowClick,
  className = '',
}) {
  if (loading) {
    return <LoadingState />
  }

  if (error) {
    return <ErrorState message={error} onRetry={onRetry} />
  }

  if (!data || data.length === 0) {
    return <EmptyState title={emptyTitle} message={emptyMessage} />
  }

  return (
    <div className={`w-full overflow-x-auto ${className}`}>
      <table className="w-full min-w-[600px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wider text-[#A3A3A3] dark:border-slate-700 dark:text-slate-400">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-4 py-3.5 ${col.align === 'right' ? 'text-right' : ''} ${col.className || ''}`}
              >
                {col.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-700/70">
          {data.map((row, idx) => {
            const key = typeof rowKey === 'function' ? rowKey(row, idx) : row[rowKey] ?? idx
            return (
              <tr
                key={key}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={`transition-colors ${
                  onRowClick
                    ? 'cursor-pointer hover:bg-[#00B074]/5 dark:hover:bg-slate-700/40'
                    : 'hover:bg-slate-50/70 dark:hover:bg-slate-700/20'
                }`}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 py-3.5 text-[#464255] dark:text-slate-200 ${col.align === 'right' ? 'text-right' : ''} ${col.cellClassName || ''}`}
                  >
                    {col.render ? col.render(row, idx) : row[col.key]}
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
