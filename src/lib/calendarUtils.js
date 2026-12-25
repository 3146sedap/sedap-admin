// Calendar sana, vaqt va bir necha kunlik tadbirlar (multi-day) yordamchi funksiyalari.
// Backend Event maydonlari (sedap-backend/src/modules/events):
//   { id, title, description, color, startAt, endAt, createdBy }
// Ranglar README.md palitrasidan:
//   #00B074 (asosiy), #2D9CDB (ko'k), #F7C604 (sariq), #FF5B5B (qizil).

export const MONTH_NAMES = [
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

export const SHORT_MONTH_NAMES = [
  'Yan',
  'Fev',
  'Mar',
  'Apr',
  'May',
  'Iyun',
  'Iyul',
  'Avg',
  'Sen',
  'Okt',
  'Noy',
  'Dek',
]

export const WEEKDAY_NAMES = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya']

export const MAX_VISIBLE_LANES = 3

export const DEFAULT_EVENT_COLOR = '#00B074'

export const EVENT_COLORS = [
  {
    value: '#00B074',
    label: 'Tadbir',
    dotClass: 'bg-[#00B074]',
    barClass:
      'bg-[#00B074]/15 text-[#007a51] border-[#00B074]/30 hover:bg-[#00B074]/22 dark:bg-[#00B074]/22 dark:text-[#6ee7b7] dark:border-[#00B074]/40',
    badgeClass:
      'bg-[#00B074]/12 text-[#007a51] dark:bg-[#00B074]/22 dark:text-[#6ee7b7]',
  },
  {
    value: '#2D9CDB',
    label: "Ta'minot",
    dotClass: 'bg-[#2D9CDB]',
    barClass:
      'bg-[#2D9CDB]/15 text-[#176ea0] border-[#2D9CDB]/30 hover:bg-[#2D9CDB]/22 dark:bg-[#2D9CDB]/22 dark:text-[#7cc8f5] dark:border-[#2D9CDB]/40',
    badgeClass:
      'bg-[#2D9CDB]/12 text-[#176ea0] dark:bg-[#2D9CDB]/22 dark:text-[#7cc8f5]',
  },
  {
    value: '#F7C604',
    label: 'Uchrashuv',
    dotClass: 'bg-[#F7C604]',
    barClass:
      'bg-[#F7C604]/22 text-[#6e5600] border-[#F7C604]/45 hover:bg-[#F7C604]/32 dark:bg-[#F7C604]/20 dark:text-[#fde047] dark:border-[#F7C604]/40',
    badgeClass:
      'bg-[#F7C604]/22 text-[#6e5600] dark:bg-[#F7C604]/20 dark:text-[#fde047]',
  },
  {
    value: '#FF5B5B',
    label: 'Texnik ish',
    dotClass: 'bg-[#FF5B5B]',
    barClass:
      'bg-[#FF5B5B]/15 text-[#b42929] border-[#FF5B5B]/30 hover:bg-[#FF5B5B]/22 dark:bg-[#FF5B5B]/22 dark:text-[#fca5a5] dark:border-[#FF5B5B]/40',
    badgeClass:
      'bg-[#FF5B5B]/12 text-[#b42929] dark:bg-[#FF5B5B]/22 dark:text-[#fca5a5]',
  },
]

const HEX_COLOR_REGEX = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/

export function normalizeHexColor(color) {
  if (!color || typeof color !== 'string') return DEFAULT_EVENT_COLOR
  const trimmed = color.trim()
  return HEX_COLOR_REGEX.test(trimmed) ? trimmed.toUpperCase() : DEFAULT_EVENT_COLOR
}

export function getColorMeta(color) {
  const normalized = normalizeHexColor(color)
  const preset = EVENT_COLORS.find((item) => item.value.toUpperCase() === normalized)
  if (preset) {
    return { ...preset, isPreset: true }
  }
  // Backend ixtiyoriy hex rang qaytarsa ham to'g'ri ko'rsatish
  return {
    value: normalized,
    label: 'Tadbir',
    dotClass: '',
    barClass: 'border-[#E6E4F0] text-[#464255] dark:border-slate-700 dark:text-slate-100',
    badgeClass: 'bg-slate-100 text-[#464255] dark:bg-slate-700 dark:text-slate-100',
    isPreset: false,
  }
}

export function getBarStyle(meta, extra = {}) {
  if (meta.isPreset) return extra
  return {
    ...extra,
    backgroundColor: `${meta.value}24`,
    borderColor: `${meta.value}66`,
  }
}

function pad2(num) {
  return String(num).padStart(2, '0')
}

export function toDateKey(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
}

export function getTodayKey() {
  return toDateKey(new Date())
}

export function parseDateKey(dateKey) {
  const [year, month, day] = String(dateKey).split('-').map(Number)
  return new Date(year, (month || 1) - 1, day || 1)
}

export function toLocalDateKey(isoString) {
  if (!isoString) return getTodayKey()
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) {
    return String(isoString).slice(0, 10)
  }
  return toDateKey(date)
}

export function toLocalTimeString(isoString) {
  if (!isoString) return ''
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return ''
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`
}

export function combineDateAndTimeToISO(dateKey, timeStr, fallbackTime = '09:00') {
  const [year, month, day] = String(dateKey).split('-').map(Number)
  const [hours, minutes] = String(timeStr || fallbackTime).split(':').map(Number)
  const date = new Date(year, (month || 1) - 1, day || 1, hours || 0, minutes || 0, 0, 0)
  return date.toISOString()
}

export function diffDays(startKey, endKey) {
  const [y1, m1, d1] = String(startKey).split('-').map(Number)
  const [y2, m2, d2] = String(endKey).split('-').map(Number)
  const utc1 = Date.UTC(y1, (m1 || 1) - 1, d1 || 1)
  const utc2 = Date.UTC(y2, (m2 || 1) - 1, d2 || 1)
  return Math.round((utc2 - utc1) / 86400000)
}

export function normalizeEvent(raw) {
  const startDate = toLocalDateKey(raw?.startAt)
  const rawEndDate = raw?.endAt ? toLocalDateKey(raw.endAt) : startDate
  const endDate = rawEndDate >= startDate ? rawEndDate : startDate
  return {
    ...raw,
    color: normalizeHexColor(raw?.color),
    startDate,
    endDate,
    startTime: toLocalTimeString(raw?.startAt),
    endTime: raw?.endAt ? toLocalTimeString(raw.endAt) : '',
  }
}

export function buildEventPayload(form) {
  const title = form.title.trim()
  const description = form.description.trim()
  const color = normalizeHexColor(form.color)
  const startAt = combineDateAndTimeToISO(form.startDate, form.startTime, '09:00')

  const hasExplicitEnd =
    Boolean(form.endDate && form.endDate > form.startDate) || Boolean(form.endTime)
  const endAt = hasExplicitEnd
    ? combineDateAndTimeToISO(
        form.endDate || form.startDate,
        form.endTime || form.startTime || '18:00',
        '18:00'
      )
    : null

  return {
    title,
    description: description ? description : null,
    color,
    startAt,
    endAt,
  }
}

export function isMultiDayEvent(event) {
  const startDate = event?.startDate || toLocalDateKey(event?.startAt)
  const endDate = event?.endDate || (event?.endAt ? toLocalDateKey(event.endAt) : startDate)
  return Boolean(startDate && endDate && endDate > startDate)
}

export function getEventDurationDays(event) {
  const startDate = event?.startDate || toLocalDateKey(event?.startAt)
  if (!startDate) return 1
  const endDate = event?.endDate || (event?.endAt ? toLocalDateKey(event.endAt) : startDate)
  return Math.max(1, diffDays(startDate, endDate) + 1)
}

export function formatMonthTitle(year, monthIndex) {
  return `${MONTH_NAMES[monthIndex]} ${year}`
}

export function formatFullDate(dateKey) {
  if (!dateKey) return ''
  const date = parseDateKey(dateKey)
  return `${date.getDate()} ${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`
}

export function formatShortDate(dateKey) {
  if (!dateKey) return ''
  const date = parseDateKey(dateKey)
  return `${date.getDate()} ${SHORT_MONTH_NAMES[date.getMonth()]}`
}

export function formatEventDateRange(event) {
  const startDate = event?.startDate || toLocalDateKey(event?.startAt)
  const endDate = event?.endDate || (event?.endAt ? toLocalDateKey(event.endAt) : startDate)
  if (!startDate) return ''
  if (endDate <= startDate) {
    return formatFullDate(startDate)
  }
  const start = parseDateKey(startDate)
  const end = parseDateKey(endDate)
  if (start.getFullYear() === end.getFullYear()) {
    return `${formatShortDate(startDate)} – ${formatFullDate(endDate)}`
  }
  return `${formatFullDate(startDate)} – ${formatFullDate(endDate)}`
}

export function formatEventTime(event) {
  const startTime = event?.startTime ?? toLocalTimeString(event?.startAt)
  const endTime = event?.endTime ?? (event?.endAt ? toLocalTimeString(event.endAt) : '')
  if (startTime && endTime) {
    return `${startTime} – ${endTime}`
  }
  if (startTime) return startTime
  return 'Vaqt belgilanmagan'
}

export function getMonthQueryRange(year, monthIndex) {
  const weeks = buildMonthWeeks(year, monthIndex)
  const firstKey = weeks[0][0].key
  const lastKey = weeks[weeks.length - 1][6].key
  return {
    from: combineDateAndTimeToISO(firstKey, '00:00'),
    to: combineDateAndTimeToISO(lastKey, '23:59'),
  }
}

export function buildMonthWeeks(year, monthIndex) {
  const firstOfMonth = new Date(year, monthIndex, 1)
  // Haftani Dushanba (0) dan Yakshanba (6) gacha boshlash
  const firstWeekday = (firstOfMonth.getDay() + 6) % 7
  const gridStart = new Date(year, monthIndex, 1 - firstWeekday)
  const todayKey = getTodayKey()

  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()
  const totalCells = Math.ceil((firstWeekday + daysInMonth) / 7) * 7
  const weeks = []

  for (let i = 0; i < totalCells; i += 7) {
    const week = []
    for (let j = 0; j < 7; j += 1) {
      const date = new Date(
        gridStart.getFullYear(),
        gridStart.getMonth(),
        gridStart.getDate() + i + j
      )
      const key = toDateKey(date)
      week.push({
        date,
        day: date.getDate(),
        key,
        isCurrentMonth: date.getMonth() === monthIndex && date.getFullYear() === year,
        isToday: key === todayKey,
        isWeekend: j >= 5,
      })
    }
    weeks.push(week)
  }

  return weeks
}

export function getEventsForDay(events, dateKey) {
  return events
    .map(normalizeEvent)
    .filter((ev) => ev.startDate <= dateKey && ev.endDate >= dateKey)
    .sort((a, b) => {
      const multiDiff = Number(isMultiDayEvent(b)) - Number(isMultiDayEvent(a))
      if (multiDiff !== 0) return multiDiff
      if (a.startDate !== b.startDate) return a.startDate.localeCompare(b.startDate)
      return (a.startTime || '99:99').localeCompare(b.startTime || '99:99')
    })
}

export function getEventsForMonth(events, year, monthIndex) {
  const monthStart = toDateKey(new Date(year, monthIndex, 1))
  const monthEnd = toDateKey(new Date(year, monthIndex + 1, 0))
  return events
    .map(normalizeEvent)
    .filter((ev) => ev.startDate <= monthEnd && ev.endDate >= monthStart)
}

export function getMonthStats(events, year, monthIndex) {
  const monthEvents = getEventsForMonth(events, year, monthIndex)
  const multiDay = monthEvents.filter(isMultiDayEvent).length
  return {
    total: monthEvents.length,
    multiDay,
    singleDay: monthEvents.length - multiDay,
  }
}

/**
 * Bir hafta qatori (7 kun) uchun tadbirlarni gorizontal yo'laklarga (lane) joylaydi.
 * Bir necha kunlik tadbirlar kesishmasdan ustma-ust tartiblanadi.
 */
export function buildWeekLayout(week, events, maxVisibleLanes = MAX_VISIBLE_LANES) {
  const weekStartKey = week[0].key
  const weekEndKey = week[6].key

  const segments = events
    .map(normalizeEvent)
    .filter((ev) => ev.startDate <= weekEndKey && ev.endDate >= weekStartKey)
    .map((ev) => {
      const startCol =
        ev.startDate < weekStartKey ? 0 : Math.max(0, diffDays(weekStartKey, ev.startDate))
      const endCol =
        ev.endDate > weekEndKey ? 6 : Math.min(6, diffDays(weekStartKey, ev.endDate))
      return {
        event: ev,
        startCol,
        endCol,
        span: endCol - startCol + 1,
        continuesLeft: ev.startDate < weekStartKey,
        continuesRight: ev.endDate > weekEndKey,
      }
    })
    .sort((a, b) => {
      if (a.startCol !== b.startCol) return a.startCol - b.startCol
      if (b.span !== a.span) return b.span - a.span
      if (a.event.startDate !== b.event.startDate) {
        return a.event.startDate.localeCompare(b.event.startDate)
      }
      return (a.event.title || '').localeCompare(b.event.title || '')
    })

  const lanes = []
  const placed = []

  for (const segment of segments) {
    let laneIndex = lanes.findIndex((lane) =>
      lane.every((item) => item.endCol < segment.startCol || item.startCol > segment.endCol)
    )
    if (laneIndex === -1) {
      laneIndex = lanes.length
      lanes.push([])
    }
    lanes[laneIndex].push(segment)
    placed.push({ ...segment, lane: laneIndex })
  }

  const visibleSegments = placed.filter((item) => item.lane < maxVisibleLanes)
  const hiddenByCol = Array(7).fill(0)

  for (const item of placed) {
    if (item.lane >= maxVisibleLanes) {
      for (let col = item.startCol; col <= item.endCol; col += 1) {
        hiddenByCol[col] += 1
      }
    }
  }

  return {
    visibleSegments,
    hiddenByCol,
    laneCount: Math.min(lanes.length, maxVisibleLanes),
    totalLanes: lanes.length,
  }
}
