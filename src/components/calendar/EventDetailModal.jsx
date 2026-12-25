import { useEffect, useState } from 'react'
import { CalendarDays, Clock, Pencil, Trash2, User, X } from 'lucide-react'
import { Button } from '../ui'
import {
  formatEventDateRange,
  formatEventTime,
  getColorMeta,
  getEventDurationDays,
  isMultiDayEvent,
} from '../../lib/calendarUtils'

export function EventDetailModal({
  event,
  canWrite,
  deleting,
  onClose,
  onEdit,
  onDelete,
}) {
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    setConfirmDelete(false)
  }, [event?.id])

  useEffect(() => {
    if (!event) return undefined
    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [event, onClose])

  if (!event) return null

  const colorMeta = getColorMeta(event.color)
  const multiDay = isMultiDayEvent(event)
  const duration = getEventDurationDays(event)

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1.5 w-full" style={{ backgroundColor: colorMeta.value }} />

        <div className="p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${colorMeta.badgeClass}`}>
                  {colorMeta.label}
                </span>
                {multiDay && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#F3F2F7] text-[#464255] dark:bg-slate-700 dark:text-slate-200">
                    {duration} kunlik tadbir
                  </span>
                )}
              </div>
              <h2
                id="event-detail-title"
                className="text-lg font-bold text-[#464255] dark:text-slate-100 leading-snug"
              >
                {event.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Yopish"
              className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2.5 p-3.5 rounded-xl bg-[#F3F2F7]/80 dark:bg-slate-900/50 text-sm text-[#464255] dark:text-slate-200">
            <div className="flex items-center gap-2.5">
              <CalendarDays className="w-4 h-4 text-[#00B074] shrink-0" />
              <span>{formatEventDateRange(event)}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-[#2D9CDB] shrink-0" />
              <span>{formatEventTime(event)}</span>
            </div>
            {event.createdBy?.name && (
              <div className="flex items-center gap-2.5">
                <User className="w-4 h-4 text-[#A3A3A3] shrink-0" />
                <span>Yaratgan: {event.createdBy.name}</span>
              </div>
            )}
          </div>

          {event.description && (
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {event.description}
            </p>
          )}

          {canWrite && (
            <div className="pt-3 border-t border-slate-100 dark:border-slate-700">
              {confirmDelete ? (
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                  <p className="text-xs font-semibold text-[#FF5B5B]">
                    Tadbir o‘chirilsinmi?
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={deleting}
                      onClick={() => setConfirmDelete(false)}
                    >
                      Bekor qilish
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      loading={deleting}
                      onClick={() => onDelete(event.id)}
                    >
                      {deleting ? 'O‘chirilmoqda...' : 'Tasdiqlash'}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setConfirmDelete(true)}
                  >
                    <Trash2 className="w-4 h-4 text-[#FF5B5B]" />
                    <span className="text-[#FF5B5B]">O‘chirish</span>
                  </Button>
                  <Button variant="primary" size="sm" onClick={() => onEdit(event)}>
                    <Pencil className="w-4 h-4" />
                    <span>Tahrirlash</span>
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
