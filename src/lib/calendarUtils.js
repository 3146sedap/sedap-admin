// Pure date and layout helpers for the Sedap Calendar page (Monday-first month grid)

export const WEEKDAYS_SHORT = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya']

export const WEEKDAYS_FULL = [
  'Dushanba',
  'Seshanba',
  'Chorshanba',
  'Payshanba',
  'Juma',
  'Shanba',
  'Yakshanba',
]

export const MONTHS_UZ = [
  'Yanvar',
  'Fevral',
  'Mart',
  'Aprel',
  'May',
  'Iyun',
  'Iyul',
  'Avgust',
  'Sentabr',
  'Oktabr',
  'Noyabr',
  'Dekabr',
]

export const EVENT_CATEGORIES = [
  { id: 'banquet', label: 'Banket' },
  { id: 'delivery', label: 'Yetkazish' },
  { id: 'staff', label: 'Xodimlar' },
  { id: 'promo', label: 'Aksiya' },
]

// Sedap palette from README.md: #00B074, #2D9CDB, #FF5B5B, #F7C604
export const EVENT_COLORS = {
  green: {
    id: 'green',
    label: 'Yashil',
    hex: '#00B074',
    dot: 'bg-[#00B074]',
    bar: 'bg-[#00B074]/15 text-[#008256] border-[#00B074] dark:bg-[#00B074]/22 dark:text-[#4ade9e]',
    badge: 'bg-[#00B074]/12 text-[#008a5b] dark:bg-[#00B074]/20 dark:text-[#4ade9e]',
  },
  blue: {
    id: 'blue',
    label: "Ko'k",
    hex: '#2D9CDB',
    dot: 'bg-[#2D9CDB]',
    bar: 'bg-[#2D9CDB]/15 text-[#1c76aa] border-[#2D9CDB] dark:bg-[#2D9CDB]/22 dark:text-[#7ac8f4]',
    badge: 'bg-[#2D9CDB]/12 text-[#1c76aa] dark:bg-[#2D9CDB]/20 dark:text-[#7ac8f4]',
  },
  red: {
    id: 'red',
    label: 'Qizil',
    hex: '#FF5B5B',
    dot: 'bg-[#FF5B5B]',
    bar: 'bg-[#FF5B5B]/15 text-[#c73232] border-[#FF5B5B] dark:bg-[#FF5B5B]/22 dark:text-[#ff9292]',
    badge: 'bg-[#FF5B5B]/12 text-[#c73232] dark:bg-[#FF5B5B]/20 dark:text-[#ff9292]',
  },
  yellow: {
    id: 'yellow',
    label: 'Sariq',
    hex: '#F7C604',
    dot: 'bg-[#F7C604]',
    bar: 'bg-[#F7C604]/22 text-[#8a6d00] border-[#d9ac00] dark:bg-[#F7C604]/20 dark:text-[#ffe066]',
    badge: 'bg-[#F7C604]/20 text-[#8a6d00] dark:bg-[#F7C604]/20 dark:text-[#ffe066]',
  },
}

export function getColorMeta(colorKey) {
  return EVENT_COLORS[colorKey] || EVENT_COLORS.green
}

export function getCategoryLabel(categoryId) {
  const found = EVENT_CATEGORIES.find((item) => item.id === categoryId)
  return found ? found.label : 'Tadbir'
}

export function pad2(num) {
  return String(num).padStart(2, '0')
}

export function toDateKey(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
}

export function parseDateKey(dateKey) {
  const [year, month, day] = dateKey.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function getTodayKey() {
  return toDateKey(new Date())
}

export function formatMonthTitle(year, monthIndex) {
  return `${MONTHS_UZ[monthIndex]} ${year}`
}

export function formatShortDate(dateKey) {
  const d = parseDateKey(dateKey)
  return `${d.getDate()} ${MONTHS_UZ[d.getMonth()].toLowerCase()}`
}

export function formatFullDate(dateKey) {
  const d = parseDateKey(dateKey)
  const weekday = WEEKDAYS_FULL[(d.getDay() + 6) % 7]
  return `${weekday}, ${d.getDate()} ${MONTHS_UZ[d.getMonth()].toLowerCase()} ${d.getFullYear()}`
}

export function formatEventDateRange(event) {
  if (!event) return ''
  if (event.startDate === event.endDate) {
    return formatFullDate(event.startDate)
  }
  const start = parseDateKey(event.startDate)
  const end = parseDateKey(event.endDate)
  if (start.getFullYear() === end.getFullYear()) {
    return `${formatShortDate(event.startDate)} — ${formatShortDate(event.endDate)} ${end.getFullYear()}`
  }
  return `${formatShortDate(event.startDate)} ${start.getFullYear()} — ${formatShortDate(event.endDate)} ${end.getFullYear()}`
}

export function formatEventTime(event) {
  if (!event || (!event.startTime && !event.endTime)) {
    return "Kun bo'yi"
  }
  if (event.startTime && event.endTime) {
    return `${event.startTime} — ${event.endTime}`
  }
  return event.startTime || event.endTime
}

/**
 * Returns weeks (arrays of 7 day objects) for a Monday-first month grid.
 */
export function buildMonthWeeks(year, monthIndex) {
  const firstOfMonth = new Date(year, monthIndex, 1)
  const lastOfMonth = new Date(year, monthIndex + 1, 0)

  // Convert JS weekday (Sun=0..Sat=6) to Monday-first index (Mon=0..Sun=6)
  const startOffset = (firstOfMonth.getDay() + 6) % 7
  const totalDays = startOffset + lastOfMonth.getDate()
  const weekCount = Math.ceil(totalDays / 7)
  const gridStart = new Date(year, monthIndex, 1 - startOffset)
  const todayKey = getTodayKey()

  const weeks = []
  for (let w = 0; w < weekCount; w += 1) {
    const days = []
    for (let d = 0; d < 7; d += 1) {
      const current = new Date(
        gridStart.getFullYear(),
        gridStart.getMonth(),
        gridStart.getDate() + w * 7 + d
      )
      const dateKey = toDateKey(current)
      days.push({
        date: current,
        dateKey,
        dayNumber: current.getDate(),
        inCurrentMonth: current.getMonth() === monthIndex,
        isToday: dateKey === todayKey,
        isWeekend: d === 5 || d === 6,
      })
    }
    weeks.push(days)
  }

  return weeks
}

/**
 * Returns events touching at least one day in the given month.
 */
export function getEventsForMonth(events, year, monthIndex) {
  const monthStart = toDateKey(new Date(year, monthIndex, 1))
  const monthEnd = toDateKey(new Date(year, monthIndex + 1, 0))
  return events.filter((ev) => ev.endDate >= monthStart && ev.startDate <= monthEnd)
}

/**
 * Returns events covering a single dateKey, multi-day first, then sorted by startTime.
 */
export function getEventsForDay(events, dateKey) {
  return [...events]
    .filter((ev) => ev.startDate <= dateKey && ev.endDate >= dateKey)
    .sort((a, b) => {
      const aMulti = a.startDate !== a.endDate ? 0 : 1
      const bMulti = b.startDate !== b.endDate ? 0 : 1
      if (aMulti !== bMulti) return aMulti - bMulti
      return (a.startTime || '00:00').localeCompare(b.startTime || '00:00')
    })
}

/**
 * Splits events intersecting a week into non-overlapping horizontal bar segments
 * with lane indices (0..maxVisibleLanes-1) and per-day overflow counts.
 */
export function buildWeekSegments(weekDays, events, maxVisibleLanes = 3) {
  const weekStart = weekDays[0].dateKey
  const weekEnd = weekDays[6].dateKey

  const intersecting = events
    .filter((ev) => ev.endDate >= weekStart && ev.startDate <= weekEnd)
    .map((ev) => {
      const clampedStart = ev.startDate < weekStart ? weekStart : ev.startDate
      const clampedEnd = ev.endDate > weekEnd ? weekEnd : ev.endDate
      const startCol = weekDays.findIndex((d) => d.dateKey === clampedStart)
      const endCol = weekDays.findIndex((d) => d.dateKey === clampedEnd)
      return {
        event: ev,
        startCol,
        endCol,
        span: endCol - startCol + 1,
        startsBeforeWeek: ev.startDate < weekStart,
        endsAfterWeek: ev.endDate > weekEnd,
      }
    })
    .sort((a, b) => {
      if (a.startCol !== b.startCol) return a.startCol - b.startCol
      if (b.span !== a.span) return b.span - a.span
      return a.event.title.localeCompare(b.event.title)
    })

  const laneOccupied = []
  const placed = []

  for (const seg of intersecting) {
    let laneIndex = laneOccupied.findIndex((row) => {
      for (let col = seg.startCol; col <= seg.endCol; col += 1) {
        if (row[col]) return false
      }
      return true
    })

    if (laneIndex === -1) {
      laneIndex = laneOccupied.length
      laneOccupied.push(Array(7).fill(false))
    }

    for (let col = seg.startCol; col <= seg.endCol; col += 1) {
      laneOccupied[laneIndex][col] = true
    }

    placed.push({ ...seg, laneIndex })
  }

  const visibleSegments = placed.filter((seg) => seg.laneIndex < maxVisibleLanes)

  const hiddenCounts = Array(7).fill(0)
  for (const seg of placed) {
    if (seg.laneIndex >= maxVisibleLanes) {
      for (let col = seg.startCol; col <= seg.endCol; col += 1) {
        hiddenCounts[col] += 1
      }
    }
  }

  return {
    visibleSegments,
    hiddenCounts,
    visibleLaneCount: Math.min(laneOccupied.length, maxVisibleLanes),
  }
}

export function getMonthStats(events, year, monthIndex) {
  const monthEvents = getEventsForMonth(events, year, monthIndex)
  return {
    total: monthEvents.length,
    multiDay: monthEvents.filter((ev) => ev.startDate !== ev.endDate).length,
    banquets: monthEvents.filter((ev) => ev.category === 'banquet').length,
  }
}
