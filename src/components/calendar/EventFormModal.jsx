import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { Button } from '../ui/Button'
import { Field } from '../ui/Field'
import { EVENT_CATEGORIES, EVENT_COLORS, getTodayKey } from '../../lib/calendarUtils'

const INPUT_CLASS =
  'w-full h-10 px-3.5 text-sm rounded-xl border border-[#E2E1EA] dark:border-[#34384B] bg-[#FAFAFC] dark:bg-[#171925] text-[#464255] dark:text-[#E6E7EE] placeholder:text-[#A3A3A3] focus:outline-none focus:ring-2 focus:ring-[#00B074]/30 focus:border-[#00B074] transition-colors'

const DEFAULT_FORM = {
  title: '',
  startDate: getTodayKey(),
  endDate: getTodayKey(),
  allDay: false,
  startTime: '18:00',
  endTime: '20:00',
  category: 'banquet',
  color: 'green',
  description: '',
}

export function EventFormModal({
  open,
  initialEvent,
  defaultDate,
  saving = false,
  onClose,
  onSubmit,
}) {
  const isEditing = Boolean(initialEvent?.id)
  const [form, setForm] = useState(DEFAULT_FORM)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (!open) return

    if (initialEvent) {
      const isAllDay = !initialEvent.startTime && !initialEvent.endTime
      setForm({
        title: initialEvent.title || '',
        startDate: initialEvent.startDate || getTodayKey(),
        endDate: initialEvent.endDate || initialEvent.startDate || getTodayKey(),
        allDay: isAllDay,
        startTime: initialEvent.startTime || '18:00',
        endTime: initialEvent.endTime || '20:00',
        category: initialEvent.category || 'banquet',
        color: initialEvent.color || 'green',
        description: initialEvent.description || '',
      })
    } else {
      const dateKey = defaultDate || getTodayKey()
      setForm({
        ...DEFAULT_FORM,
        startDate: dateKey,
        endDate: dateKey,
      })
    }
    setErrors({})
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

  function updateField(name, value) {
    setForm((prev) => {
      const next = { ...prev, [name]: value }
      if (name === 'startDate' && next.endDate < value) {
        next.endDate = value
      }
      return next
    })
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }))
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    const nextErrors = {}

    if (!form.title.trim()) {
      nextErrors.title = 'Tadbir nomini kiriting'
    }
    if (!form.startDate) {
      nextErrors.startDate = 'Boshlanish sanasini tanlang'
    }
    if (!form.endDate) {
      nextErrors.endDate = 'Tugash sanasini tanlang'
    } else if (form.startDate && form.endDate < form.startDate) {
      nextErrors.endDate = "Tugash sanasi boshlanishdan oldin bo'lmaydi"
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    onSubmit({
      title: form.title.trim(),
      startDate: form.startDate,
      endDate: form.endDate,
      startTime: form.allDay ? null : form.startTime || null,
      endTime: form.allDay ? null : form.endTime || null,
      category: form.category,
      color: form.color,
      description: form.description.trim(),
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F2130]/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-form-title"
    >
      <div
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white dark:bg-[#1E2130] border border-[#EBEAF2] dark:border-[#2C3042] rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-[#EBEAF2] dark:border-[#2C3042]">
          <h2
            id="event-form-title"
            className="text-lg font-bold text-[#464255] dark:text-white"
          >
            {isEditing ? 'Tadbirni tahrirlash' : 'Yangi tadbir qo‘shish'}
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Yopish">
            <X className="w-4 h-4" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
          <Field label="Tadbir nomi" required error={errors.title}>
            <input
              type="text"
              value={form.title}
              onChange={(e) => updateField('title', e.target.value)}
              placeholder="Masalan: VIP banket"
              className={INPUT_CLASS}
              autoFocus
            />
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Field label="Boshlanish sanasi" required error={errors.startDate}>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => updateField('startDate', e.target.value)}
                className={INPUT_CLASS}
              />
            </Field>

            <Field label="Tugash sanasi" required error={errors.endDate}>
              <input
                type="date"
                value={form.endDate}
                min={form.startDate}
                onChange={(e) => updateField('endDate', e.target.value)}
                className={INPUT_CLASS}
              />
            </Field>
          </div>

          <div className="space-y-3">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-[#464255] dark:text-[#D5D7E2] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.allDay}
                onChange={(e) => updateField('allDay', e.target.checked)}
                className="w-4 h-4 rounded accent-[#00B074]"
              />
              Kun bo‘yi davom etadi
            </label>

            {!form.allDay && (
              <div className="grid grid-cols-2 gap-3.5">
                <Field label="Boshlanish vaqti">
                  <input
                    type="time"
                    value={form.startTime}
                    onChange={(e) => updateField('startTime', e.target.value)}
                    className={INPUT_CLASS}
                  />
                </Field>
                <Field label="Tugash vaqti">
                  <input
                    type="time"
                    value={form.endTime}
                    onChange={(e) => updateField('endTime', e.target.value)}
                    className={INPUT_CLASS}
                  />
                </Field>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Field label="Turi">
              <select
                value={form.category}
                onChange={(e) => updateField('category', e.target.value)}
                className={INPUT_CLASS}
              >
                {EVENT_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Rang">
              <div className="flex items-center gap-2.5 h-10">
                {Object.values(EVENT_COLORS).map((c) => {
                  const selected = form.color === c.id
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => updateField('color', c.id)}
                      title={c.label}
                      aria-label={c.label}
                      className={`w-8 h-8 rounded-full transition-transform cursor-pointer ${
                        selected
                          ? 'scale-110 ring-2 ring-offset-2 ring-[#464255] dark:ring-white dark:ring-offset-[#1E2130]'
                          : 'opacity-80 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  )
                })}
              </div>
            </Field>
          </div>

          <Field label="Izoh">
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
              placeholder="Zal, mehmonlar soni yoki qo'shimcha ma'lumotlar..."
              className={`${INPUT_CLASS} h-auto py-2.5 resize-none`}
            />
          </Field>

          <div className="pt-3 border-t border-[#EBEAF2] dark:border-[#2C3042] flex items-center justify-end gap-2.5">
            <Button variant="secondary" onClick={onClose} disabled={saving}>
              Bekor qilish
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Saqlanmoqda...' : isEditing ? 'Saqlash' : "Qo'shish"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
