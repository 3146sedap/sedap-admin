import { useMemo, useState } from 'react'
import { AlertTriangle, CalendarOff, Plus, RotateCcw } from 'lucide-react'
import { useApi } from '../hooks/useApi'
import {
  createCalendarEvent,
  deleteCalendarEvent,
  fetchCalendarEvents,
  updateCalendarEvent,
} from '../lib/calendarApi'
import {
  buildMonthWeeks,
  formatMonthTitle,
  getEventsForDay,
  getEventsForMonth,
  getMonthStats,
  getTodayKey,
} from '../lib/calendarUtils'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { CalendarToolbar } from '../components/calendar/CalendarToolbar'
import { CalendarSkeleton } from '../components/calendar/CalendarSkeleton'
import { MonthGrid } from '../components/calendar/MonthGrid'
import { MobileAgenda } from '../components/calendar/MobileAgenda'
import { EventDetailModal } from '../components/calendar/EventDetailModal'
import { EventFormModal } from '../components/calendar/EventFormModal'
import { DayEventsModal } from '../components/calendar/DayEventsModal'

/**
 * Calendar sahifasi (/calendar)
 * Ruxsat: calendar.read
 *
 * AuthContext tayyor bo'lgach `canWrite` prop'ini quyidagicha ulang:
 *   const { can } = useAuth()
 *   const canWrite = can('calendar.write')
 */
export default function Calendar({ canWrite = true }) {
  const today = useMemo(() => new Date(), [])
  const [viewYear, setViewYear] = useState(today.getFullYear())
  const [viewMonth, setViewMonth] = useState(today.getMonth())
  const [selectedDateKey, setSelectedDateKey] = useState(getTodayKey())

  const [activeEvent, setActiveEvent] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editingEvent, setEditingEvent] = useState(null)
  const [formDefaultDate, setFormDefaultDate] = useState(getTodayKey())
  const [overflowDateKey, setOverflowDateKey] = useState(null)

  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [actionError, setActionError] = useState(null)

  const { data, setData, loading, error, retry } = useApi(
    () => fetchCalendarEvents({ year: viewYear, month: viewMonth + 1 }),
    [viewYear, viewMonth]
  )

  const events = useMemo(() => (Array.isArray(data) ? data : []), [data])
  const weeks = useMemo(() => buildMonthWeeks(viewYear, viewMonth), [viewYear, viewMonth])
  const monthEvents = useMemo(
    () => getEventsForMonth(events, viewYear, viewMonth),
    [events, viewYear, viewMonth]
  )
  const stats = useMemo(
    () => (loading || error ? null : getMonthStats(events, viewYear, viewMonth)),
    [events, viewYear, viewMonth, loading, error]
  )

  const overflowEvents = useMemo(
    () => (overflowDateKey ? getEventsForDay(events, overflowDateKey) : []),
    [events, overflowDateKey]
  )

  function handlePrevMonth() {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1)
      setViewMonth(11)
    } else {
      setViewMonth((m) => m - 1)
    }
  }

  function handleNextMonth() {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1)
      setViewMonth(0)
    } else {
      setViewMonth((m) => m + 1)
    }
  }

  function handleToday() {
    const now = new Date()
    setViewYear(now.getFullYear())
    setViewMonth(now.getMonth())
    setSelectedDateKey(getTodayKey())
  }

  function openNewEventModal(dateKey) {
    setActionError(null)
    setOverflowDateKey(null)
    setActiveEvent(null)
    setEditingEvent(null)
    setFormDefaultDate(dateKey || selectedDateKey || getTodayKey())
    setFormOpen(true)
  }

  function openEditEventModal(event) {
    setActionError(null)
    setActiveEvent(null)
    setEditingEvent(event)
    setFormDefaultDate(event.startDate)
    setFormOpen(true)
  }

  async function handleSaveEvent(payload) {
    setSaving(true)
    setActionError(null)
    try {
      if (editingEvent?.id) {
        const updated = await updateCalendarEvent(editingEvent.id, payload)
        setData((prev) =>
          (Array.isArray(prev) ? prev : []).map((ev) => (ev.id === updated.id ? updated : ev))
        )
      } else {
        const created = await createCalendarEvent(payload)
        setData((prev) => [...(Array.isArray(prev) ? prev : []), created])
      }
      setFormOpen(false)
      setEditingEvent(null)
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Tadbirni saqlab bo'lmadi.")
    } finally {
      setSaving(false)
    }
  }

  async function handleDeleteEvent(id) {
    setDeleting(true)
    setActionError(null)
    try {
      await deleteCalendarEvent(id)
      setData((prev) => (Array.isArray(prev) ? prev : []).filter((ev) => ev.id !== id))
      setActiveEvent(null)
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Tadbirni o'chirib bo'lmadi.")
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-5">
      <CalendarToolbar
        year={viewYear}
        monthIndex={viewMonth}
        stats={stats}
        canWrite={canWrite}
        onPrevMonth={handlePrevMonth}
        onNextMonth={handleNextMonth}
        onToday={handleToday}
        onNewEvent={() => openNewEventModal(selectedDateKey)}
      />

      {actionError && (
        <div
          role="alert"
          className="px-4 py-3 rounded-xl bg-[#FF5B5B]/12 border border-[#FF5B5B]/30 text-sm font-medium text-[#c73232] dark:text-[#ff9292] flex items-center justify-between gap-3"
        >
          <span>{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            className="text-xs font-bold underline cursor-pointer shrink-0"
          >
            Yopish
          </button>
        </div>
      )}

      {/* 1. Yuklanmoqda */}
      {loading && <CalendarSkeleton />}

      {/* 2. Xato va qayta urinish */}
      {!loading && error && (
        <Card className="p-8 sm:p-12 text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FF5B5B]/12 flex items-center justify-center">
            <AlertTriangle className="w-7 h-7 text-[#FF5B5B]" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-[#464255] dark:text-white">
            Ma’lumotlarni yuklab bo‘lmadi
          </h2>
          <p className="mt-1.5 max-w-md mx-auto text-sm text-[#8E8C9E] dark:text-[#9CA0B5]">
            {typeof error === 'string' ? error : error?.message || "Noma'lum xatolik yuz berdi."}
          </p>
          <Button variant="primary" className="mt-5" onClick={retry}>
            <RotateCcw className="w-4 h-4" />
            <span>Qayta urinish</span>
          </Button>
        </Card>
      )}

      {/* 3. Bo'sh va 4. Ma'lumot bor */}
      {!loading && !error && (
        <>
          {monthEvents.length === 0 && (
            <Card className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-dashed border-[#D8D6E4] dark:border-[#3A3E52]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#F3F2F7] dark:bg-[#272B3C] flex items-center justify-center shrink-0">
                  <CalendarOff className="w-4 h-4 text-[#8E8C9E]" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#464255] dark:text-white">
                    {formatMonthTitle(viewYear, viewMonth)} oyida tadbirlar yo‘q
                  </p>
                  <p className="text-xs text-[#8E8C9E] dark:text-[#9CA0B5]">
                    Boshqa oyga o‘ting yoki yangi tadbir qo‘shing.
                  </p>
                </div>
              </div>
              {canWrite && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => openNewEventModal(selectedDateKey)}
                  className="self-start sm:self-center shrink-0"
                >
                  <Plus className="w-3.5 h-3.5 text-[#00B074]" />
                  <span>Tadbir qo‘shish</span>
                </Button>
              )}
            </Card>
          )}

          <MonthGrid
            weeks={weeks}
            events={events}
            canWrite={canWrite}
            onSelectEvent={setActiveEvent}
            onSelectDay={(dateKey) => {
              setSelectedDateKey(dateKey)
              openNewEventModal(dateKey)
            }}
            onShowMoreDay={setOverflowDateKey}
          />

          <MobileAgenda
            weeks={weeks}
            events={events}
            selectedDateKey={selectedDateKey}
            canWrite={canWrite}
            onSelectDate={setSelectedDateKey}
            onSelectEvent={setActiveEvent}
            onAddEvent={openNewEventModal}
          />
        </>
      )}

      <EventDetailModal
        event={activeEvent}
        canWrite={canWrite}
        deleting={deleting}
        onClose={() => setActiveEvent(null)}
        onEdit={openEditEventModal}
        onDelete={handleDeleteEvent}
      />

      <EventFormModal
        open={formOpen}
        initialEvent={editingEvent}
        defaultDate={formDefaultDate}
        saving={saving}
        onClose={() => {
          setFormOpen(false)
          setEditingEvent(null)
        }}
        onSubmit={handleSaveEvent}
      />

      <DayEventsModal
        dateKey={overflowDateKey}
        events={overflowEvents}
        canWrite={canWrite}
        onClose={() => setOverflowDateKey(null)}
        onSelectEvent={(ev) => {
          setOverflowDateKey(null)
          setActiveEvent(ev)
        }}
        onAddEvent={openNewEventModal}
      />
    </div>
  )
}
