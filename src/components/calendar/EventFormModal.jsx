import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { Button } from '../ui'
import {
  DEFAULT_EVENT_COLOR,
  EVENT_COLORS,
  buildEventPayload,
  getTodayKey,
  normalizeEvent,
} from '../../lib/calendarUtils'

const INPUT_CLASS =
  'w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/60 px-3 py-2 text-sm text-[#464255] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00B074]/35 focus:border-[#00B074] transition-colors'

const LABEL_CLASS = 'block text-xs font-semibold text-[#464255] dark:text-slate-300 mb-1.5'

function createInitialState(initialEvent, defaultDate) {
  const fallbackDate = defaultDate || getTodayKey()
  if (!initialEvent) {
    return {
      title: '',
      startDate: fallbackDate,
      endDate: fallbackDate,
      startTime: '10:00',
      endTime: '11:30',
      color: DEFAULT_EVENT_COLOR,
      description: '',
    }
  }

  const normalized = normalizeEvent(initialEvent)
  return {
    title: normalized.title || '',
    startDate: normalized.startDate || fallbackDate,
    endDate: normalized.endDate || normalized.startDate || fallbackDate,
    startTime: normalized.startTime || '09:00',
    endTime: normalized.endTime || '',
    color: normalized.color || DEFAULT_EVENT_COLOR,
    description: normalized.description || '',
  }
}

export function EventFormModal({
  open,
  initialEvent,
  defaultDate,
  saving,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(() => createInitialState(initialEvent, defaultDate))
  const [formError, setFormError] = useState('')

  useEffect(() => {
    if (!open) return
    setForm(createInitialState(initialEvent, defaultDate))
    setFormError('')
  }, [open, initialEvent, defaultDate])

  useEffect(() => {
    if (!open) return undefined
    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  if (!open) return null

  function updateField(field, value) {
    setForm((prev) => {
      const next = { ...prev, [field]: value }
      if (field === 'startDate' && next.endDate < value) {
        next.endDate = value
      }
      return next
    })
  }

  function handleSubmit(e) {
    e.preventDefault()
    const trimmedTitle = form.title.trim()

    if (!trimmedTitle) {
      setFormError('Tadbir nomini kiriting.')
      return
    }
    if (trimmedTitle.length > 200) {
      setFormError('Tadbir nomi 200 belgidan oshmasligi kerak.')
      return
    }
    if (!form.startDate) {
      setFormError('Boshlanish sanasini tanlang.')
      return
    }
    if (form.endDate < form.startDate) {
      setFormError('Tugash sanasi boshlanish sanasidan oldin bo‘lishi mumkin emas.')
      return
    }
    if (
      form.endDate === form.startDate &&
      form.startTime &&
      form.endTime &&
      form.endTime < form.startTime
    ) {
      setFormError('Tugash vaqti boshlanish vaqtidan oldin bo‘lishi mumkin emas.')
      return
    }
    if (form.description.trim().length > 2000) {
      setFormError('Izoh 2000 belgidan oshmasligi kerak.')
      return
    }

    setFormError('')
    onSubmit(buildEventPayload(form))
  }

  const isEditing = Boolean(initialEvent?.id)

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-form-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-700">
          <h2 id="event-form-title" className="text-base font-bold text-[#464255] dark:text-slate-100">
            {isEditing ? 'Tadbirni tahrirlash' : 'Yangi tadbir'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {formError && (
            <div
              role="alert"
              className="px-3.5 py-2.5 rounded-xl bg-[#FF5B5B]/12 border border-[#FF5B5B]/30 text-xs font-semibold text-[#b42929] dark:text-[#fca5a5]"
            >
              {formError}
            </div>
          )}

          <div>
            <label htmlFor="cal-title" className={LABEL_CLASS}>
              Tadbir nomi *
            </label>
            <input
              id="cal-title"
              type="text"
              maxLength={200}
              value={form.title}
              onChange={(e) => updateField('title', e.target.value)}
              placeholder="Masalan: Yangi menyu taqdimoti"
              className={INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="cal-start-date" className={LABEL_CLASS}>
                Boshlanish sanasi *
              </label>
              <input
                id="cal-start-date"
                type="date"
                value={form.startDate}
                onChange={(e) => updateField('startDate', e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="cal-end-date" className={LABEL_CLASS}>
                Tugash sanasi
              </label>
              <input
                id="cal-end-date"
                type="date"
                min={form.startDate}
                value={form.endDate}
                onChange={(e) => updateField('endDate', e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="cal-start-time" className={LABEL_CLASS}>
                Boshlanish vaqti
              </label>
              <input
                id="cal-start-time"
                type="time"
                value={form.startTime}
                onChange={(e) => updateField('startTime', e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="cal-end-time" className={LABEL_CLASS}>
                Tugash vaqti
              </label>
              <input
                id="cal-end-time"
                type="time"
                value={form.endTime}
                onChange={(e) => updateField('endTime', e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div>
            <span className={LABEL_CLASS}>Rang / toifa</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {EVENT_COLORS.map((preset) => {
                const selected = form.color?.toUpperCase() === preset.value
                return (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => updateField('color', preset.value)}
                    className={`px-2.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      selected
                        ? `${preset.badgeClass} border-current`
                        : 'border-slate-200 dark:border-slate-700 text-[#464255] dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${preset.dotClass}`} />
                    <span>{preset.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <label htmlFor="cal-description" className={LABEL_CLASS}>
              Izoh
            </label>
            <textarea
              id="cal-description"
              rows={3}
              maxLength={2000}
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
              placeholder="Tadbir haqida qisqa ma’lumot..."
              className={`${INPUT_CLASS} resize-none`}
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-700">
            <Button variant="outline" size="sm" type="button" onClick={onClose} disabled={saving}>
              Bekor qilish
            </Button>
            <Button variant="primary" size="sm" type="submit" loading={saving}>
              {saving ? 'Saqlanmoqda...' : isEditing ? 'Yangilash' : 'Saqlash'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
