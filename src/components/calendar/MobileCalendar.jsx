import { CalendarOff, Clock, Plus } from 'lucide-react'
import { Button, Card } from '../ui'
import {
  WEEKDAY_NAMES,
  formatEventDateRange,
  formatEventTime,
  formatFullDate,
  getColorMeta,
  getEventDurationDays,
  getEventsForDay,
  isMultiDayEvent,
} from '../../lib/calendarUtils'

export function MobileCalendar({
  weeks,
  events,
  selectedDateKey,
  canWrite,
  onSelectDate,
  onSelectEvent,
  onAddEvent,
}) {
  const selectedDayEvents = getEventsForDay(events, selectedDateKey)

  return (
    <div className="md:hidden space-y-4">
      {/* Ixcham oy kalendari (375px uchun moslangan) */}
      <Card className="!p-3">
        <div className="grid grid-cols-7 gap-1 mb-1">
          {WEEKDAY_NAMES.map((dayName, idx) => (
            <div
              key={dayName}
              className={`py-1.5 text-center text-[11px] font-bold uppercase ${
                idx >= 5
                  ? 'text-[#FF5B5B]'
                  : 'text-[#A3A3A3] dark:text-slate-400'
              }`}
            >
              {dayName}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {weeks.flat().map((day) => {
            const dayEvents = getEventsForDay(events, day.key)
            const isSelected = day.key === selectedDateKey
            const dots = dayEvents.slice(0, 3)

            return (
              <button
                key={day.key}
                type="button"
                onClick={() => onSelectDate(day.key)}
                className={`h-11 rounded-xl flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#00B074] text-white shadow-sm'
                    : day.isToday
                      ? 'bg-[#00B074]/12 text-[#007a51] dark:text-[#6ee7b7] font-bold'
                      : day.isCurrentMonth
                        ? 'text-[#464255] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
                        : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                <span className="text-xs font-semibold leading-none">{day.day}</span>
                <span className="flex items-center justify-center gap-0.5 h-1.5">
                  {dots.map((ev) => {
                    const colorMeta = getColorMeta(ev.color)
                    return (
                      <span
                        key={ev.id}
                        className={`w-1.5 h-1.5 rounded-full ${
                          isSelected ? 'bg-white' : colorMeta.dotClass
                        }`}
                        style={
                          !isSelected && !colorMeta.isPreset
                            ? { backgroundColor: colorMeta.value }
                            : undefined
                        }
                      />
                    )
                  })}
                </span>
              </button>
            )
          })}
        </div>
      </Card>

      {/* Tanlangan kun tadbirlari ro'yxati */}
      <Card className="!p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-[#464255] dark:text-slate-100 truncate">
              {formatFullDate(selectedDateKey)}
            </h2>
            <p className="text-xs text-[#A3A3A3] dark:text-slate-400">
              {selectedDayEvents.length} ta tadbir
            </p>
          </div>
          {canWrite && (
            <Button variant="outline" size="sm" onClick={() => onAddEvent(selectedDateKey)}>
              <Plus className="w-3.5 h-3.5 text-[#00B074]" />
              <span>Qo‘shish</span>
            </Button>
          )}
        </div>

        {selectedDayEvents.length === 0 ? (
          <div className="py-6 text-center rounded-xl bg-[#F3F2F7]/70 dark:bg-slate-900/50">
            <CalendarOff className="w-6 h-6 mx-auto text-slate-400" />
            <p className="mt-2 text-xs font-medium text-[#A3A3A3] dark:text-slate-400">
              Bu kunda tadbirlar yo‘q
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {selectedDayEvents.map((ev) => {
              const colorMeta = getColorMeta(ev.color)
              const multiDay = isMultiDayEvent(ev)
              const duration = getEventDurationDays(ev)

              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => onSelectEvent(ev)}
                  className="w-full text-left p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 hover:border-[#00B074]/50 transition-colors cursor-pointer flex gap-3"
                >
                  <span
                    className={`w-1 rounded-full shrink-0 ${colorMeta.dotClass}`}
                    style={!colorMeta.isPreset ? { backgroundColor: colorMeta.value } : undefined}
                  />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${colorMeta.badgeClass}`}>
                        {colorMeta.label}
                      </span>
                      {multiDay && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#F3F2F7] text-[#464255] dark:bg-slate-700 dark:text-slate-200">
                          {duration} kun
                        </span>
                      )}
                    </div>

                    <p className="text-sm font-semibold text-[#464255] dark:text-slate-100 leading-snug">
                      {ev.title}
                    </p>

                    <span className="inline-flex items-center gap-1.5 text-xs text-[#A3A3A3] dark:text-slate-400">
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {multiDay ? formatEventDateRange(ev) : formatEventTime(ev)}
                      </span>
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </Card>
    </div>
  )
}
