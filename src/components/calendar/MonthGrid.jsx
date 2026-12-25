import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { Card } from '../ui'
import {
  WEEKDAY_NAMES,
  buildWeekLayout,
  getBarStyle,
  getColorMeta,
  isMultiDayEvent,
} from '../../lib/calendarUtils'

export function MonthGrid({
  weeks,
  events,
  canWrite,
  onSelectEvent,
  onSelectDay,
  onShowMoreDay,
}) {
  return (
    <Card className="hidden md:block !p-0 overflow-hidden">
      {/* Hafta kunlari sarlavhasi */}
      <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-700 bg-[#F3F2F7]/80 dark:bg-slate-900/50">
        {WEEKDAY_NAMES.map((dayName, idx) => (
          <div
            key={dayName}
            className={`py-3 text-center text-xs font-bold uppercase tracking-wider ${
              idx >= 5
                ? 'text-[#FF5B5B]'
                : 'text-[#464255] dark:text-slate-300'
            }`}
          >
            {dayName}
          </div>
        ))}
      </div>

      {/* Oy hafta qatorlari */}
      <div className="divide-y divide-slate-200 dark:divide-slate-700">
        {weeks.map((week) => {
          const layout = buildWeekLayout(week, events)
          const lanes = Array.from({ length: layout.laneCount }, (_, laneIdx) =>
            layout.visibleSegments.filter((seg) => seg.lane === laneIdx)
          )

          return (
            <div key={week[0].key} className="relative min-h-[126px]">
              {/* Orqa fon kun katakchalari */}
              <div className="grid grid-cols-7 h-full min-h-[126px] divide-x divide-slate-200 dark:divide-slate-700">
                {week.map((day) => (
                  <div
                    key={day.key}
                    onClick={() => {
                      if (canWrite) onSelectDay(day.key)
                    }}
                    className={`group flex flex-col justify-between p-2 transition-colors ${
                      day.isCurrentMonth
                        ? 'bg-white dark:bg-slate-800/95'
                        : 'bg-[#F3F2F7]/65 dark:bg-slate-900/60'
                    } ${canWrite ? 'cursor-pointer hover:bg-[#F3F2F7]/50 dark:hover:bg-slate-700/40' : ''}`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${
                          day.isToday
                            ? 'bg-[#00B074] text-white shadow-sm'
                            : day.isCurrentMonth
                              ? day.isWeekend
                                ? 'text-[#FF5B5B]'
                                : 'text-[#464255] dark:text-slate-200'
                              : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {day.day}
                      </span>

                      {canWrite && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            onSelectDay(day.key)
                          }}
                          aria-label={`${day.key} kuniga tadbir qo'shish`}
                          className="w-6 h-6 rounded-md inline-flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 text-[#00B074] hover:bg-[#00B074]/12 transition-all cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Bir necha kunlik va bir kunlik tadbirlar qatlami */}
              <div className="pointer-events-none absolute inset-x-0 top-10 px-0.5 space-y-1">
                {lanes.map((laneSegments, laneIdx) => (
                  <div key={laneIdx} className="grid grid-cols-7 gap-x-0">
                    {laneSegments.map((seg) => {
                      const colorMeta = getColorMeta(seg.event.color)
                      const multiDay = isMultiDayEvent(seg.event)
                      const roundLeft = seg.continuesLeft
                        ? 'rounded-l-none border-l-0'
                        : 'rounded-l-md ml-1'
                      const roundRight = seg.continuesRight
                        ? 'rounded-r-none border-r-0'
                        : 'rounded-r-md mr-1'

                      return (
                        <button
                          key={`${seg.event.id}-${week[0].key}`}
                          type="button"
                          style={getBarStyle(colorMeta, {
                            gridColumn: `${seg.startCol + 1} / span ${seg.span}`,
                          })}
                          onClick={(e) => {
                            e.stopPropagation()
                            onSelectEvent(seg.event)
                          }}
                          title={`${seg.event.title} (${seg.event.startDate}${multiDay ? ` – ${seg.event.endDate}` : ''})`}
                          className={`pointer-events-auto h-6 px-2 border text-left text-[11px] font-semibold leading-none flex items-center gap-1 min-w-0 truncate transition-colors cursor-pointer ${colorMeta.barClass} ${roundLeft} ${roundRight}`}
                        >
                          {seg.continuesLeft && (
                            <ChevronLeft className="w-3 h-3 shrink-0 opacity-70" />
                          )}
                          {!seg.continuesLeft && (
                            <span
                              className={`w-1.5 h-1.5 rounded-full shrink-0 ${colorMeta.dotClass}`}
                              style={!colorMeta.isPreset ? { backgroundColor: colorMeta.value } : undefined}
                            />
                          )}
                          {!seg.continuesLeft && !multiDay && seg.event.startTime && (
                            <span className="shrink-0 opacity-75 font-medium">
                              {seg.event.startTime}
                            </span>
                          )}
                          <span className="truncate">{seg.event.title}</span>
                          {seg.continuesRight && (
                            <ChevronRight className="w-3 h-3 shrink-0 ml-auto opacity-70" />
                          )}
                        </button>
                      )
                    })}
                  </div>
                ))}
              </div>

              {/* Sig'magan tadbirlar uchun "+N yana" tugmalari */}
              <div className="pointer-events-none absolute inset-x-0 bottom-1 grid grid-cols-7">
                {layout.hiddenByCol.map((hiddenCount, colIdx) => {
                  const day = week[colIdx]
                  return (
                    <div key={day.key} className="px-2">
                      {hiddenCount > 0 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            onShowMoreDay(day.key)
                          }}
                          className="pointer-events-auto text-[11px] font-semibold text-[#2D9CDB] hover:underline cursor-pointer"
                        >
                          +{hiddenCount} yana
                        </button>
                      )}
                    </div>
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
