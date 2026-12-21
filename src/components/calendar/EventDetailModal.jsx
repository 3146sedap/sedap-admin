import { useEffect, useState } from 'react'
import { AlignLeft, Calendar, Clock, Pencil, Trash2, X } from 'lucide-react'
import { Button } from '../ui/Button'
import { StatusBadge } from '../ui/StatusBadge'
import {
  formatEventDateRange,
  formatEventTime,
  getCategoryLabel,
  getColorMeta,
} from '../../lib/calendarUtils'

export function EventDetailModal({
  event,
  canWrite,
  deleting = false,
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

  const color = getColorMeta(event.color)
  const isMultiDay = event.startDate !== event.endDate

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F2130]/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-detail-title"
    >
      <div
        className="w-full max-w-md bg-white dark:bg-[#1E2130] border border-[#EBEAF2] dark:border-[#2C3042] rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1.5 w-full" style={{ backgroundColor: color.hex }} />

        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge className={color.badge}>
                  <span className={`w-2 h-2 rounded-full ${color.dot}`} />
                  {getCategoryLabel(event.category)}
                </StatusBadge>
                {isMultiDay && (
                  <StatusBadge className="bg-[#F3F2F7] text-[#464255] dark:bg-[#2A2E40] dark:text-[#D5D7E2]">
                    Bir necha kunlik
                  </StatusBadge>
                )}
              </div>
              <h2
                id="event-detail-title"
                className="text-xl font-bold text-[#464255] dark:text-white leading-snug break-words"
              >
                {event.title}
              </h2>
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              aria-label="Yopish"
              className="shrink-0 -mr-1 -mt-1"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          <div className="mt-5 space-y-3.5 text-sm">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#F3F2F7] dark:bg-[#272B3C] flex items-center justify-center shrink-0">
                <Calendar className="w-4 h-4 text-[#00B074]" />
              </div>
              <div>
                <p className="text-xs font-medium text-[#8E8C9E] dark:text-[#9CA0B5]">Sana</p>
                <p className="font-semibold text-[#464255] dark:text-[#E6E7EE]">
                  {formatEventDateRange(event)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#F3F2F7] dark:bg-[#272B3C] flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4 text-[#2D9CDB]" />
              </div>
              <div>
                <p className="text-xs font-medium text-[#8E8C9E] dark:text-[#9CA0B5]">Vaqt</p>
                <p className="font-semibold text-[#464255] dark:text-[#E6E7EE]">
                  {formatEventTime(event)}
                </p>
              </div>
            </div>

            {event.description && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#F3F2F7] dark:bg-[#272B3C] flex items-center justify-center shrink-0">
                  <AlignLeft className="w-4 h-4 text-[#F7C604]" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#8E8C9E] dark:text-[#9CA0B5]">Izoh</p>
                  <p className="mt-0.5 text-[#464255] dark:text-[#D5D7E2] leading-relaxed break-words">
                    {event.description}
                  </p>
                </div>
              </div>
            )}
          </div>

          {confirmDelete ? (
            <div className="mt-6 p-3.5 rounded-xl bg-[#FF5B5B]/10 border border-[#FF5B5B]/30 space-y-3">
              <p className="text-sm font-medium text-[#c73232] dark:text-[#ff9292]">
                Ushbu tadbirni haqiqatan ham o‘chirmoqchimisiz?
              </p>
              <div className="flex items-center justify-end gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setConfirmDelete(false)}
                  disabled={deleting}
                >
                  Bekor qilish
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => onDelete(event.id)}
                  disabled={deleting}
                >
                  {deleting ? "O'chirilmoqda..." : "Ha, o'chirish"}
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-6 pt-4 border-t border-[#EBEAF2] dark:border-[#2C3042] flex items-center justify-between gap-2">
              {canWrite ? (
                <>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => setConfirmDelete(true)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>O‘chirish</span>
                  </Button>

                  <div className="flex items-center gap-2">
                    <Button variant="secondary" size="sm" onClick={onClose}>
                      Yopish
                    </Button>
                    <Button variant="primary" size="sm" onClick={() => onEdit(event)}>
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Tahrirlash</span>
                    </Button>
                  </div>
                </>
              ) : (
                <div className="w-full flex justify-end">
                  <Button variant="secondary" size="sm" onClick={onClose}>
                    Yopish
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
