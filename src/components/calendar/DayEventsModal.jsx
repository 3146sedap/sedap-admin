import { useEffect } from 'react'
import { Clock, Plus, X } from 'lucide-react'
import { Button } from '../ui'
import {
  formatEventDateRange,
  formatEventTime,
  formatFullDate,
  getColorMeta,
  isMultiDayEvent,
} from '../../lib/calendarUtils'

export function DayEventsModal({
  dateKey,
  events,
  canWrite,
  onClose,
  onSelectEvent,
  onAddEvent,
}) {
  useEffect(() => {
    if (!dateKey) return undefined
    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [dateKey, onClose])

  if (!dateKey) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="day-events-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-700">
          <div>
            <h2 id="day-events-title" className="text-base font-bold text-[#464255] dark:text-slate-100">
              {formatFullDate(dateKey)}
            </h2>
            <p className="text-xs text-[#A3A3A3] dark:text-slate-400">
              Jami {events.length} ta tadbir
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 max-h-[60vh] overflow-y-auto space-y-2.5">
          {events.map((ev) => {
            const colorMeta = getColorMeta(ev.color)
            const multiDay = isMultiDayEvent(ev)
            return (
              <button
                key={ev.id}
                type="button"
                onClick={() => onSelectEvent(ev)}
                className="w-full text-left p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#00B074]/50 bg-[#F3F2F7]/50 dark:bg-slate-900/50 transition-colors cursor-pointer flex gap-3"
              >
                <span
                  className={`w-1 rounded-full shrink-0 ${colorMeta.dotClass}`}
                  style={!colorMeta.isPreset ? { backgroundColor: colorMeta.value } : undefined}
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <span className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold ${colorMeta.badgeClass}`}>
                    {colorMeta.label}
                  </span>
                  <p className="text-sm font-semibold text-[#464255] dark:text-slate-100 truncate">
                    {ev.title}
                  </p>
                  <p className="text-xs text-[#A3A3A3] dark:text-slate-400 inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>{multiDay ? formatEventDateRange(ev) : formatEventTime(ev)}</span>
                  </p>
                </div>
              </button>
            )
          })}
        </div>

        {canWrite && (
          <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-700 flex justify-end">
            <Button variant="primary" size="sm" onClick={() => onAddEvent(dateKey)}>
              <Plus className="w-4 h-4" />
              <span>Shu kunga tadbir qo‘shish</span>
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
