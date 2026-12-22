// sedap-backend API shartnomasi (src/modules/events):
//   GET    /api/events?from=&to=&search=&page=&limit=  (calendar.read)  -> { items, total, page, limit }
//   POST   /api/events                                 (calendar.write) -> Event
//   PATCH  /api/events/:id                             (calendar.write) -> Event
//   DELETE /api/events/:id                             (calendar.write) -> { deleted: true, id }
//
// origin/main/src/lib/api.js bilan bir xil tamoyil:
//   - Backend ishlab turganda har doim haqiqiy /api/events ga murojaat qiladi.
//   - Serverdan kelgan 4xx/5xx ApiError xatolarini o'z holicha qaytaradi.
//   - Faqat VITE_USE_MOCK !== 'false' bo'lganda va backend tarmoqda ochilmasa, vaqtinchalik JSON ishlatiladi.

import { ApiError, api } from './api'
import initialEvents from '../data/calendarEvents.json'

const USE_MOCK_FALLBACK = import.meta.env.VITE_USE_MOCK !== 'false'

let mockStore = initialEvents.map((event) => ({ ...event }))
let nextMockId =
  mockStore.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1

function filterMockEvents({ from, to, search, page = 1, limit = 200 } = {}) {
  const fromDate = from ? new Date(from) : null
  const toDate = to ? new Date(to) : null
  const q = search ? String(search).trim().toLowerCase() : ''

  const filtered = mockStore
    .filter((event) => {
      const start = new Date(event.startAt)
      const end = event.endAt ? new Date(event.endAt) : start
      if (fromDate && end < fromDate) return false
      if (toDate && start > toDate) return false
      if (q) {
        const hay = `${event.title || ''} ${event.description || ''}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
    .sort((a, b) => new Date(a.startAt) - new Date(b.startAt) || a.id - b.id)

  const safePage = Math.max(1, Number(page) || 1)
  const safeLimit = Math.min(200, Math.max(1, Number(limit) || 200))
  const startIdx = (safePage - 1) * safeLimit
  const items = filtered.slice(startIdx, startIdx + safeLimit).map((item) => ({ ...item }))

  return {
    items,
    total: filtered.length,
    page: safePage,
    limit: safeLimit,
  }
}

function buildQuery(params = {}) {
  const searchParams = new URLSearchParams()
  if (params.from) searchParams.set('from', params.from)
  if (params.to) searchParams.set('to', params.to)
  if (params.search) searchParams.set('search', params.search)
  if (params.page) searchParams.set('page', String(params.page))
  if (params.limit) searchParams.set('limit', String(params.limit))
  const qs = searchParams.toString()
  return qs ? `?${qs}` : ''
}

export async function getCalendarEvents(params = {}) {
  const query = buildQuery({ limit: 200, ...params })
  try {
    return await api.get(`/events${query}`)
  } catch (err) {
    if (!USE_MOCK_FALLBACK || err instanceof ApiError) throw err
    return filterMockEvents({ limit: 200, ...params })
  }
}

export async function createCalendarEvent(payload) {
  try {
    return await api.post('/events', payload)
  } catch (err) {
    if (!USE_MOCK_FALLBACK || err instanceof ApiError) throw err
    const created = {
      id: nextMockId++,
      title: payload.title,
      description: payload.description ?? null,
      color: payload.color ?? null,
      startAt: payload.startAt,
      endAt: payload.endAt ?? null,
      createdBy: null,
    }
    mockStore = [...mockStore, created]
    return { ...created }
  }
}

export async function updateCalendarEvent(id, payload) {
  try {
    return await api.patch(`/events/${id}`, payload)
  } catch (err) {
    if (!USE_MOCK_FALLBACK || err instanceof ApiError) throw err
    let updated = null
    mockStore = mockStore.map((event) => {
      if (String(event.id) !== String(id)) return event
      updated = {
        ...event,
        ...(payload.title !== undefined ? { title: payload.title } : {}),
        ...(payload.description !== undefined ? { description: payload.description } : {}),
        ...(payload.color !== undefined ? { color: payload.color } : {}),
        ...(payload.startAt !== undefined ? { startAt: payload.startAt } : {}),
        ...(payload.endAt !== undefined ? { endAt: payload.endAt } : {}),
      }
      return updated
    })
    if (!updated) {
      throw new ApiError('Tadbir topilmadi.', 404)
    }
    return { ...updated }
  }
}

export async function deleteCalendarEvent(id) {
  try {
    return await api.delete(`/events/${id}`)
  } catch (err) {
    if (!USE_MOCK_FALLBACK || err instanceof ApiError) throw err
    const exists = mockStore.some((event) => String(event.id) === String(id))
    if (!exists) {
      throw new ApiError('Tadbir topilmadi.', 404)
    }
    mockStore = mockStore.filter((event) => String(event.id) !== String(id))
    return { deleted: true, id: Number(id) }
  }
}
