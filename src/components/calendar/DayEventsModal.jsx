import { useEffect } from 'react'
import { Clock, Plus, X } from 'lucide-react'
import { Button } from '../ui/Button'
import {
  formatEventTime,
  formatFullDate,
  getCategoryLabel,
  getColorMeta,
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F2130]/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-md bg-white dark:bg-[#1E2130] border border-[#EBEAF2] dark:border-[#2C3042] rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#EBEAF2] dark:border-[#2C3042]">
          <div>
            <h3 className="text-base font-bold text-[#464255] dark:text-white">
              {formatFullDate(dateKey)}
            </h3>
            <p className="text-xs text-[#8E8C9E] dark:text-[#9CA0B5]">
              {events.length} ta tadbir
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Yopish">
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="p-4 max-h-[60vh] overflow-y-auto space-y-2.5">
          {events.map((ev) => {
            const color = getColorMeta(ev.color)
            return (
              <button
                key={ev.id}
                type="button"
                onClick={() => onSelectEvent(ev)}
                className="w-full text-left p-3.5 rounded-xl border border-[#EBEAF2] dark:border-[#2C3042] hover:border-[#00B074]/50 hover:bg-[#FAF9FC] dark:hover:bg-[#25293A] transition-colors cursor-pointer flex items-start gap-3"
              >
                <span
                  className="w-1 self-stretch rounded-full shrink-0"
                  style={{ backgroundColor: color.hex }}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-[#464255] dark:text-white truncate">
                      {ev.title}
                    </span>
                    <span className="text-[11px] font-semibold text-[#8E8C9E] shrink-0">
                      {getCategoryLabel(ev.category)}
                    </span>
                  </div>
                  <p className="mt-1 inline-flex items-center gap-1 text-xs text-[#8E8C9E] dark:text-[#9CA0B5]">
                    <Clock className="w-3 h-3" />
                    {formatEventTime(ev)}
                  </p>
                </div>
              </button>
            )
          })}
        </div>

        {canWrite && (
          <div className="px-4 py-3 border-t border-[#EBEAF2] dark:border-[#2C3042] flex justify-end">
            <Button variant="primary" size="sm" onClick={() => onAddEvent(dateKey)}>
              <Plus className="w-3.5 h-3.5" />
              <span>Shu kunga qo‘shish</span>
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
