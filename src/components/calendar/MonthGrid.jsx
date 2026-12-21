import { Plus } from 'lucide-react'
import { Card } from '../ui/Card'
import {
  WEEKDAYS_SHORT,
  buildWeekSegments,
  getColorMeta,
} from '../../lib/calendarUtils'

const MAX_VISIBLE_LANES = 3

export function MonthGrid({
  weeks,
  events,
  canWrite,
  onSelectEvent,
  onSelectDay,
  onShowMoreDay,
}) {
  return (
    <Card className="overflow-hidden hidden md:block">
      {/* Hafta kunlari: Dushanba -> Yakshanba */}
      <div className="grid grid-cols-7 border-b border-[#EBEAF2] dark:border-[#2C3042] bg-[#FAF9FC] dark:bg-[#191C29]">
        {WEEKDAYS_SHORT.map((label, idx) => (
          <div
            key={label}
            className={`px-3 py-3 text-center text-xs font-bold uppercase tracking-wider ${
              idx >= 5
                ? 'text-[#FF5B5B]/80 dark:text-[#ff8f8f]/85'
                : 'text-[#8E8C9E] dark:text-[#9CA0B5]'
            }`}
          >
            {label}
          </div>
        ))}
      </div>

      {/* Oy haftalari */}
      <div className="divide-y divide-[#EBEAF2] dark:divide-[#2C3042]">
        {weeks.map((weekDays) => {
          const weekKey = weekDays[0].dateKey
          const { visibleSegments, hiddenCounts } = buildWeekSegments(
            weekDays,
            events,
            MAX_VISIBLE_LANES
          )
          const hasAnyHidden = hiddenCounts.some((count) => count > 0)

          return (
            <div
              key={weekKey}
              className="relative"
              style={{ minHeight: hasAnyHidden ? '148px' : '132px' }}
            >
              {/* Kun kataklari */}
              <div className="grid grid-cols-7 divide-x divide-[#EBEAF2] dark:divide-[#2C3042] h-full absolute inset-0">
                {weekDays.map((day, colIdx) => {
                  const hiddenCount = hiddenCounts[colIdx]
                  return (
                    <div
                      key={day.dateKey}
                      onClick={() => canWrite && onSelectDay(day.dateKey)}
                      className={`group flex flex-col justify-between p-2 transition-colors ${
                        day.inCurrentMonth
                          ? 'bg-white dark:bg-[#1E2130]'
                          : 'bg-[#F8F8FB] dark:bg-[#181B27]'
                      } ${
                        canWrite
                          ? 'cursor-pointer hover:bg-[#00B074]/[0.03] dark:hover:bg-[#00B074]/[0.06]'
                          : ''
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold transition-colors ${
                            day.isToday
                              ? 'bg-[#00B074] text-white shadow-sm shadow-[#00B074]/30'
                              : day.inCurrentMonth
                                ? day.isWeekend
                                  ? 'text-[#FF5B5B] dark:text-[#ff8f8f]'
                                  : 'text-[#464255] dark:text-[#E6E7EE]'
                                : 'text-[#B5B4C2] dark:text-[#5B6075]'
                          }`}
                        >
                          {day.dayNumber}
                        </span>

                        {canWrite && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              onSelectDay(day.dateKey)
                            }}
                            aria-label={`${day.dateKey} kuniga tadbir qo'shish`}
                            className="opacity-0 group-hover:opacity-100 focus:opacity-100 w-6 h-6 rounded-lg flex items-center justify-center text-[#00B074] hover:bg-[#00B074]/12 transition-all cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {hiddenCount > 0 ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            onShowMoreDay(day.dateKey)
                          }}
                          className="mt-auto w-fit px-1.5 py-0.5 rounded-md text-[11px] font-bold text-[#00B074] hover:bg-[#00B074]/12 transition-colors cursor-pointer"
                        >
                          +{hiddenCount} yana
                        </button>
                      ) : (
                        <span className="h-4" />
                      )}
                    </div>
                  )
                })}
              </div>

              {/* Bir kunlik va bir necha kunlik tadbir chiziqlari */}
              <div
                className="relative z-10 pt-10 pb-6 grid grid-cols-7 gap-y-1 pointer-events-none"
                style={{
                  gridTemplateRows: `repeat(${MAX_VISIBLE_LANES}, minmax(24px, auto))`,
                }}
              >
                {visibleSegments.map((seg) => {
                  const color = getColorMeta(seg.event.color)
                  const isContinuation = seg.startsBeforeWeek
                  const continuesNext = seg.endsAfterWeek
                  const roundedClass =
                    isContinuation && continuesNext
                      ? 'rounded-none'
                      : isContinuation
                        ? 'rounded-r-md rounded-l-none'
                        : continuesNext
                          ? 'rounded-l-md rounded-r-none'
                          : 'rounded-md'
                  const marginClass = `${isContinuation ? 'ml-0' : 'ml-1.5'} ${continuesNext ? 'mr-0' : 'mr-1.5'}`
                  const borderClass = isContinuation ? 'border-l-0' : 'border-l-[3px]'

                  return (
                    <button
                      key={`${seg.event.id}-${weekKey}`}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        onSelectEvent(seg.event)
                      }}
                      style={{
                        gridColumn: `${seg.startCol + 1} / span ${seg.span}`,
                        gridRow: seg.laneIndex + 1,
                      }}
                      title={seg.event.title}
                      className={`pointer-events-auto h-6 px-2 flex items-center gap-1.5 text-left text-[11px] sm:text-xs font-semibold truncate transition-all hover:brightness-95 dark:hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00B074]/50 cursor-pointer ${color.bar} ${roundedClass} ${marginClass} ${borderClass}`}
                    >
                      {!isContinuation && seg.event.startTime && (
                        <span className="opacity-75 font-medium shrink-0 hidden xl:inline">
                          {seg.event.startTime}
                        </span>
                      )}
                      <span className="truncate">{seg.event.title}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
