import { ChevronLeft, ChevronRight } from 'lucide-react'
import Button from './Button'

export default function Pagination({
  page = 1,
  limit = 10,
  total = 0,
  onPageChange,
  className = '',
}) {
  const totalPages = Math.max(1, Math.ceil(total / limit))
  if (total === 0) return null

  const start = (page - 1) * limit + 1
  const end = Math.min(total, page * limit)

  const pages = []
  const maxVisible = 5
  let startPage = Math.max(1, page - Math.floor(maxVisible / 2))
  const endPage = Math.min(totalPages, startPage + maxVisible - 1)
  if (endPage - startPage + 1 < maxVisible) {
    startPage = Math.max(1, endPage - maxVisible + 1)
  }
  for (let p = startPage; p <= endPage; p += 1) {
    pages.push(p)
  }

  return (
    <div
      className={`flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm sm:flex-row dark:border-slate-700/70 ${className}`}
    >
      <p className="text-xs font-medium text-[#A3A3A3] dark:text-slate-400">
        {start}–{end} / jami {total} ta
      </p>

      <div className="flex items-center gap-1.5">
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Oldingi sahifa"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>

        {pages.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            className={`h-8 min-w-8 rounded-lg px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
              p === page
                ? 'bg-[#00B074] text-white'
                : 'text-[#464255] hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            {p}
          </button>
        ))}

        <Button
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Keyingi sahifa"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
