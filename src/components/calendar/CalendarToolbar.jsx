import { CalendarDays, ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { Button, Card } from '../ui'
import { EVENT_COLORS, formatMonthTitle } from '../../lib/calendarUtils'

export function CalendarToolbar({
  year,
  monthIndex,
  stats,
  activeColor,
  canWrite,
  onPrevMonth,
  onNextMonth,
  onToday,
  onSelectColor,
  onNewEvent,
}) {
  return (
    <Card className="p-4 sm:p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#00B074]/12 dark:bg-[#00B074]/20 flex items-center justify-center shrink-0">
            <CalendarDays className="w-5 h-5 text-[#00B074]" />
          </div>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold text-[#464255] dark:text-slate-100 tracking-tight">
              Calendar
            </h1>
            <p className="text-xs sm:text-sm text-[#A3A3A3] dark:text-slate-400">
              {stats
                ? `${stats.total} ta tadbir · ${stats.multiDay} ta ko‘p kunlik`
                : 'Oylik tadbirlar va ish jadvali'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F3F2F7]/70 dark:bg-slate-900/60 p-1">
            <button
              type="button"
              onClick={onPrevMonth}
              aria-label="Oldingi oy"
              className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-[#464255] dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="min-w-[130px] sm:min-w-[148px] text-center text-sm font-semibold text-[#464255] dark:text-slate-100 px-2 select-none">
              {formatMonthTitle(year, monthIndex)}
            </span>
            <button
              type="button"
              onClick={onNextMonth}
              aria-label="Keyingi oy"
              className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-[#464255] dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <Button variant="outline" size="sm" onClick={onToday}>
            Bugun
          </Button>

          {canWrite && (
            <Button variant="primary" size="sm" onClick={onNewEvent}>
              <Plus className="w-4 h-4" />
              <span>Yangi tadbir</span>
            </Button>
          )}
        </div>
      </div>

      {/* Rang (toifa) filtrlari — README palitrasi */}
      <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-700/70">
        <button
          type="button"
          onClick={() => onSelectColor('all')}
          className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer border ${
            activeColor === 'all'
              ? 'bg-[#464255] text-white border-[#464255] dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
              : 'bg-white text-[#464255] border-slate-200 hover:bg-slate-50 dark:bg-slate-900/50 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-700'
          }`}
        >
          Barchasi
        </button>

        {EVENT_COLORS.map((preset) => {
          const isActive = activeColor === preset.value
          return (
            <button
              key={preset.value}
              type="button"
              onClick={() => onSelectColor(isActive ? 'all' : preset.value)}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer border ${
                isActive
                  ? `${preset.badgeClass} border-current`
                  : 'bg-white text-[#464255] border-slate-200 hover:bg-slate-50 dark:bg-slate-900/50 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-700'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${preset.dotClass}`} />
              <span>{preset.label}</span>
            </button>
          )
        })}
      </div>
    </Card>
  )
}
