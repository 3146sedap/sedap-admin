import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import { PERMISSIONS } from '../config/permissions'
import { useAuth } from '../context/AuthContext'
import { useApi } from '../hooks/useApi'
import {
  createCalendarEvent,
  deleteCalendarEvent,
  getCalendarEvents,
  updateCalendarEvent,
} from '../lib/calendarApi'
import {
  buildMonthWeeks,
  formatMonthTitle,
  getEventsForDay,
  getEventsForMonth,
  getMonthQueryRange,
  getMonthStats,
  getTodayKey,
  normalizeEvent,
} from '../lib/calendarUtils'
import { Button, Card, EmptyState, ErrorState } from '../components/ui'
import { CalendarToolbar } from '../components/calendar/CalendarToolbar'
import { CalendarSkeleton } from '../components/calendar/CalendarSkeleton'
import { MonthGrid } from '../components/calendar/MonthGrid'
import { MobileCalendar } from '../components/calendar/MobileCalendar'
import { EventDetailModal } from '../components/calendar/EventDetailModal'
import { EventFormModal } from '../components/calendar/EventFormModal'
import { DayEventsModal } from '../components/calendar/DayEventsModal'

/**
 * Calendar sahifasi (/calendar)
 * Ruxsat: calendar.read (ko'rish), calendar.write (qo'shish/tahrirlash/o'chirish)
 * API: sedap-backend /api/events ({ items, total, page, limit })
 */
export default function CalendarPage() {
  const { can } = useAuth()
  const canWrite = can(PERMISSIONS.CALENDAR_WRITE)

  const now = useMemo(() => new Date(), [])
  const [viewYear, setViewYear] = useState(now.getFullYear())
  const [viewMonth, setViewMonth] = useState(now.getMonth())
  const [selectedDateKey, setSelectedDateKey] = useState(getTodayKey())
  const [activeColor, setActiveColor] = useState('all')

  const [activeEvent, setActiveEvent] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editingEvent, setEditingEvent] = useState(null)
  const [formDefaultDate, setFormDefaultDate] = useState(getTodayKey())
  const [overflowDateKey, setOverflowDateKey] = useState(null)

  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [actionError, setActionError] = useState('')

  const queryRange = useMemo(
    () => getMonthQueryRange(viewYear, viewMonth),
    [viewYear, viewMonth]
  )

  const { data, setData, loading, error, refetch } = useApi(
    () => getCalendarEvents({ from: queryRange.from, to: queryRange.to, limit: 200 }),
    [queryRange.from, queryRange.to]
  )

  const allEvents = useMemo(() => {
    const rawItems = Array.isArray(data) ? data : data?.items
    return Array.isArray(rawItems) ? rawItems.map(normalizeEvent) : []
  }, [data])

  const filteredEvents = useMemo(() => {
    if (activeColor === 'all') return allEvents
    return allEvents.filter((ev) => ev.color === activeColor)
  }, [allEvents, activeColor])

  const weeks = useMemo(() => buildMonthWeeks(viewYear, viewMonth), [viewYear, viewMonth])

  const visibleMonthEvents = useMemo(
    () => getEventsForMonth(filteredEvents, viewYear, viewMonth),
    [filteredEvents, viewYear, viewMonth]
  )

  const stats = useMemo(() => {
    if (loading || error) return null
    return getMonthStats(filteredEvents, viewYear, viewMonth)
  }, [filteredEvents, viewYear, viewMonth, loading, error])

  const overflowEvents = useMemo(() => {
    if (!overflowDateKey) return []
    return getEventsForDay(filteredEvents, overflowDateKey)
  }, [filteredEvents, overflowDateKey])

  function updateItems(updater) {
    setData((prev) => {
      if (Array.isArray(prev)) {
        return updater(prev)
      }
      const prevItems = Array.isArray(prev?.items) ? prev.items : []
      const nextItems = updater(prevItems)
      return {
        ...(prev || { page: 1, limit: 200 }),
        items: nextItems,
        total: nextItems.length,
      }
    })
  }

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
    const today = new Date()
    setViewYear(today.getFullYear())
    setViewMonth(today.getMonth())
    setSelectedDateKey(getTodayKey())
  }

  function openNewEventModal(dateKey) {
    setActionError('')
    setOverflowDateKey(null)
    setActiveEvent(null)
    setEditingEvent(null)
    setFormDefaultDate(dateKey || selectedDateKey || getTodayKey())
    setFormOpen(true)
  }

  function openEditEventModal(event) {
    setActionError('')
    setActiveEvent(null)
    setEditingEvent(event)
    setFormDefaultDate(event.startDate)
    setFormOpen(true)
  }

  async function handleSaveEvent(payload) {
    setSaving(true)
    setActionError('')
    try {
      if (editingEvent?.id) {
        const updated = await updateCalendarEvent(editingEvent.id, payload)
        updateItems((prev) =>
          prev.map((ev) => (String(ev.id) === String(updated.id) ? updated : ev))
        )
      } else {
        const created = await createCalendarEvent(payload)
        updateItems((prev) => [...prev, created])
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
    setActionError('')
    try {
      await deleteCalendarEvent(id)
      updateItems((prev) => prev.filter((ev) => String(ev.id) !== String(id)))
      setActiveEvent(null)
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Tadbirni o'chirib bo'lmadi.")
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-4 sm:space-y-5 font-['Barlow',sans-serif] text-[#464255] dark:text-slate-100">
      <CalendarToolbar
        year={viewYear}
        monthIndex={viewMonth}
        stats={stats}
        activeColor={activeColor}
        canWrite={canWrite}
        onPrevMonth={handlePrevMonth}
        onNextMonth={handleNextMonth}
        onToday={handleToday}
        onSelectColor={setActiveColor}
        onNewEvent={() => openNewEventModal(selectedDateKey)}
      />

      {actionError && (
        <div
          role="alert"
          className="px-4 py-3 rounded-xl bg-[#FF5B5B]/12 border border-[#FF5B5B]/30 text-sm font-medium text-[#b42929] dark:text-[#fca5a5] flex items-center justify-between gap-3"
        >
          <span>{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError('')}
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
        <Card>
          <ErrorState
            title="Ma’lumotlarni yuklab bo‘lmadi"
            message={error}
            onRetry={refetch}
          />
        </Card>
      )}

      {/* 3. Bo'sh va 4. Ma'lumot bor */}
      {!loading && !error && (
        <>
          {visibleMonthEvents.length === 0 && (
            <Card className="!p-0">
              <EmptyState
                title={
                  activeColor === 'all'
                    ? `${formatMonthTitle(viewYear, viewMonth)} oyida tadbirlar yo‘q`
                    : `${formatMonthTitle(viewYear, viewMonth)} oyida tanlangan rangda tadbirlar yo‘q`
                }
                message={
                  activeColor === 'all'
                    ? 'Boshqa oyga o‘ting yoki yangi tadbir qo‘shing.'
                    : 'Filtrni tozalang yoki yangi tadbir qo‘shing.'
                }
                action={
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {activeColor !== 'all' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setActiveColor('all')}
                      >
                        Barchasini ko‘rish
                      </Button>
                    )}
                    {canWrite && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => openNewEventModal(selectedDateKey)}
                      >
                        <Plus className="w-4 h-4" />
                        <span>Tadbir qo‘shish</span>
                      </Button>
                    )}
                  </div>
                }
              />
            </Card>
          )}

          <MonthGrid
            weeks={weeks}
            events={filteredEvents}
            canWrite={canWrite}
            onSelectEvent={setActiveEvent}
            onSelectDay={(dateKey) => {
              setSelectedDateKey(dateKey)
              openNewEventModal(dateKey)
            }}
            onShowMoreDay={setOverflowDateKey}
          />

          <MobileCalendar
            weeks={weeks}
            events={filteredEvents}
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
