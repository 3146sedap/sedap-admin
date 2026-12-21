import { CalendarDays, ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { Button } from '../ui/Button'
import { formatMonthTitle } from '../../lib/calendarUtils'

export function CalendarToolbar({
  year,
  monthIndex,
  stats,
  canWrite,
  onPrevMonth,
  onNextMonth,
  onToday,
  onNewEvent,
}) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#464255] dark:text-white">
          Calendar
        </h1>
        <p className="mt-1 text-sm text-[#8E8C9E] dark:text-[#9CA0B5]">
          {stats
            ? `${stats.total} ta tadbir · ${stats.multiDay} ta bir necha kunlik · ${stats.banquets} ta banket`
            : 'Restoran tadbirlari va oylik jadval'}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2.5">
        <div className="flex items-center gap-1.5 bg-white dark:bg-[#1E2130] border border-[#EBEAF2] dark:border-[#2C3042] rounded-2xl p-1.5 shadow-[0_4px_16px_rgba(70,66,85,0.04)]">
          <Button
            variant="ghost"
            size="icon"
            onClick={onPrevMonth}
            aria-label="Oldingi oy"
            title="Oldingi oy"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>

          <div className="min-w-[136px] sm:min-w-[152px] px-2 text-center">
            <span className="inline-flex items-center gap-1.5 text-sm sm:text-base font-bold text-[#464255] dark:text-white whitespace-nowrap">
              <CalendarDays className="w-4 h-4 text-[#00B074] shrink-0 hidden sm:inline" />
              {formatMonthTitle(year, monthIndex)}
            </span>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={onNextMonth}
            aria-label="Keyingi oy"
            title="Keyingi oy"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>

        <Button variant="secondary" onClick={onToday}>
          Bugun
        </Button>

        {canWrite && (
          <Button variant="primary" onClick={onNewEvent}>
            <Plus className="w-4 h-4" />
            <span>Yangi tadbir</span>
          </Button>
        )}
      </div>
    </div>
  )
}
