import { CalendarOff, Clock, Plus } from 'lucide-react'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import {
  WEEKDAYS_SHORT,
  formatEventTime,
  formatFullDate,
  getCategoryLabel,
  getColorMeta,
  getEventsForDay,
} from '../../lib/calendarUtils'

export function MobileAgenda({
  weeks,
  events,
  selectedDateKey,
  canWrite,
  onSelectDate,
  onSelectEvent,
  onAddEvent,
}) {
  const selectedEvents = getEventsForDay(events, selectedDateKey)

  return (
    <div className="md:hidden space-y-4">
      {/* 375px uchun ixcham oy ko'rinishi */}
      <Card className="p-3">
        <div className="grid grid-cols-7 mb-1.5">
          {WEEKDAYS_SHORT.map((label, idx) => (
            <div
              key={label}
              className={`py-1 text-center text-[11px] font-bold uppercase ${
                idx >= 5
                  ? 'text-[#FF5B5B]/80 dark:text-[#ff8f8f]/85'
                  : 'text-[#8E8C9E] dark:text-[#9CA0B5]'
              }`}
            >
              {label}
            </div>
          ))}
        </div>

        <div className="space-y-1">
          {weeks.map((weekDays) => (
            <div key={weekDays[0].dateKey} className="grid grid-cols-7 gap-0.5">
              {weekDays.map((day) => {
                const dayEvents = getEventsForDay(events, day.dateKey)
                const isSelected = day.dateKey === selectedDateKey
                const dots = dayEvents.slice(0, 3)

                return (
                  <button
                    key={day.dateKey}
                    type="button"
                    onClick={() => onSelectDate(day.dateKey)}
                    className={`relative min-h-[44px] rounded-xl flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#00B074] text-white shadow-sm shadow-[#00B074]/30'
                        : day.isToday
                          ? 'bg-[#00B074]/12 text-[#008a5b] dark:text-[#4ade9e] ring-1 ring-[#00B074]/40'
                          : day.inCurrentMonth
                            ? 'text-[#464255] dark:text-[#E6E7EE] hover:bg-[#F3F2F7] dark:hover:bg-[#272B3C]'
                            : 'text-[#B5B4C2] dark:text-[#5B6075]'
                    }`}
                  >
                    <span className="text-xs font-bold leading-none">{day.dayNumber}</span>
                    <span className="flex items-center justify-center gap-0.5 h-1.5">
                      {dots.map((ev) => {
                        const color = getColorMeta(ev.color)
                        return (
                          <span
                            key={ev.id}
                            className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : color.dot}`}
                          />
                        )
                      })}
                    </span>
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      </Card>

      {/* Tanlangan kun tadbirlari ro'yxati */}
      <Card className="p-4">
        <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#EBEAF2] dark:border-[#2C3042]">
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-[#464255] dark:text-white leading-snug">
              {formatFullDate(selectedDateKey)}
            </h2>
            <p className="text-xs text-[#8E8C9E] dark:text-[#9CA0B5]">
              {selectedEvents.length > 0
                ? `${selectedEvents.length} ta tadbir`
                : "Tadbirlar yo'q"}
            </p>
          </div>
          {canWrite && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onAddEvent(selectedDateKey)}
              className="shrink-0"
            >
              <Plus className="w-3.5 h-3.5 text-[#00B074]" />
              <span>Qo‘shish</span>
            </Button>
          )}
        </div>

        {selectedEvents.length === 0 ? (
          <div className="py-7 text-center">
            <div className="w-10 h-10 mx-auto rounded-xl bg-[#F3F2F7] dark:bg-[#272B3C] flex items-center justify-center">
              <CalendarOff className="w-5 h-5 text-[#A3A3A3]" />
            </div>
            <p className="mt-2.5 text-sm font-medium text-[#8E8C9E] dark:text-[#9CA0B5]">
              Bu kun uchun tadbir rejalashtirilmagan
            </p>
          </div>
        ) : (
          <div className="mt-3 space-y-2.5">
            {selectedEvents.map((ev) => {
              const color = getColorMeta(ev.color)
              const isMultiDay = ev.startDate !== ev.endDate

              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => onSelectEvent(ev)}
                  className="w-full text-left p-3 rounded-xl bg-[#FAF9FC] dark:bg-[#25293A] border border-[#EBEAF2] dark:border-[#32364A] hover:border-[#00B074]/50 transition-colors cursor-pointer flex items-start gap-3"
                >
                  <span
                    className="w-1 self-stretch rounded-full shrink-0"
                    style={{ backgroundColor: color.hex }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold text-[#464255] dark:text-white leading-snug break-words">
                        {ev.title}
                      </p>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${color.badge}`}
                      >
                        {getCategoryLabel(ev.category)}
                      </span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#8E8C9E] dark:text-[#9CA0B5]">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatEventTime(ev)}
                      </span>
                      {isMultiDay && (
                        <span>
                          {ev.startDate.slice(5)} → {ev.endDate.slice(5)}
                        </span>
                      )}
                    </div>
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
