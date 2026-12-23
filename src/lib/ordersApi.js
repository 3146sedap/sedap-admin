import initialOrders from '../data/orders.json'
import { api, getStoredToken } from './api'

const TRANSITIONS = {
  NEW: ['ACCEPTED', 'CANCELED'],
  ACCEPTED: ['COOKING', 'CANCELED'],
  COOKING: ['ON_DELIVERY', 'CANCELED'],
  ON_DELIVERY: ['DELIVERED', 'CANCELED'],
  DELIVERED: [],
  CANCELED: [],
}

const STATUS_PERMISSION = {
  ACCEPTED: 'orders.accept',
  COOKING: 'orders.cook',
  ON_DELIVERY: 'orders.deliver',
  DELIVERED: 'orders.deliver',
  CANCELED: 'orders.cancel',
}

let mockOrdersStore = initialOrders.map((order) => ({ ...order }))

function isMockSession() {
  const token = getStoredToken()
  return !token || token.startsWith('mock-jwt.')
}

function canUser(user, permission) {
  if (!user) return false
  if (user.role?.key === 'owner') return true
  return Array.isArray(user.permissions) && user.permissions.includes(permission)
}

function computeNextStatuses(status, user) {
  const candidates = TRANSITIONS[status] || []
  return candidates.filter((nextStatus) => {
    const needed = STATUS_PERMISSION[nextStatus]
    return needed ? canUser(user, needed) : true
  })
}

function getMockOrders({ status = 'ALL', search = '', from = '', to = '', page = 1, limit = 10 } = {}, user) {
  const query = search.trim().toLowerCase()
  const fromDate = from ? new Date(`${from}T00:00:00`) : null
  const toDate = to ? new Date(`${to}T23:59:59.999`) : null

  const counts = {
    ALL: 0,
    NEW: 0,
    ACCEPTED: 0,
    COOKING: 0,
    ON_DELIVERY: 0,
    DELIVERED: 0,
    CANCELED: 0,
  }

  const baseFiltered = mockOrdersStore.filter((order) => {
    if (query) {
      const idMatch = String(order.id).includes(query) || `#${order.id}`.includes(query)
      const nameMatch = order.customer?.name?.toLowerCase().includes(query)
      const phoneMatch = order.customer?.phone?.toLowerCase().includes(query)
      const addressMatch = order.address?.toLowerCase().includes(query)
      if (!idMatch && !nameMatch && !phoneMatch && !addressMatch) return false
    }

    if (fromDate || toDate) {
      const created = new Date(order.createdAt)
      if (fromDate && created < fromDate) return false
      if (toDate && created > toDate) return false
    }

    return true
  })

  for (const order of baseFiltered) {
    counts.ALL += 1
    if (counts[order.status] !== undefined) {
      counts[order.status] += 1
    }
  }

  const statusFiltered =
    status && status !== 'ALL'
      ? baseFiltered.filter((order) => order.status === status)
      : baseFiltered

  const total = statusFiltered.length
  const safePage = Math.max(1, Number(page) || 1)
  const safeLimit = Math.max(1, Number(limit) || 10)
  const start = (safePage - 1) * safeLimit
  const items = statusFiltered.slice(start, start + safeLimit).map((order) => ({
    ...order,
    nextStatuses: computeNextStatuses(order.status, user),
  }))

  return {
    items,
    total,
    page: safePage,
    limit: safeLimit,
    counts,
  }
}

function getMockOrderById(id, user) {
  const numericId = Number(id)
  const order = mockOrdersStore.find((o) => o.id === numericId)
  if (!order) {
    throw new Error('Buyurtma topilmadi')
  }
  return {
    ...order,
    nextStatuses: computeNextStatuses(order.status, user),
  }
}

function updateMockOrderStatus(id, nextStatus, user) {
  const numericId = Number(id)
  const idx = mockOrdersStore.findIndex((o) => o.id === numericId)
  if (idx === -1) {
    throw new Error('Buyurtma topilmadi')
  }

  const current = mockOrdersStore[idx]
  const allowed = computeNextStatuses(current.status, user)
  if (!allowed.includes(nextStatus)) {
    throw new Error("Bu holatga o'tkazish uchun ruxsat yo'q")
  }

  const updated = {
    ...current,
    status: nextStatus,
    courier:
      nextStatus === 'ON_DELIVERY'
        ? { id: user?.id || 99, name: user?.name || 'Kuryer', phone: user?.phone || '' }
        : current.courier,
  }
  mockOrdersStore[idx] = updated

  return {
    ...updated,
    nextStatuses: computeNextStatuses(updated.status, user),
  }
}

export async function fetchOrders(params = {}, user = null) {
  if (isMockSession()) {
    return getMockOrders(params, user)
  }

  const qs = new URLSearchParams()
  if (params.status && params.status !== 'ALL') qs.set('status', params.status)
  if (params.search?.trim()) qs.set('search', params.search.trim())
  if (params.from) qs.set('from', params.from)
  if (params.to) qs.set('to', params.to)
  qs.set('page', String(params.page || 1))
  qs.set('limit', String(params.limit || 10))

  try {
    return await api.get(`/orders?${qs.toString()}`)
  } catch (err) {
    if (err?.name === 'TypeError') {
      return getMockOrders(params, user)
    }
    throw err
  }
}

export async function fetchOrderById(id, user = null) {
  if (isMockSession()) {
    return getMockOrderById(id, user)
  }

  try {
    return await api.get(`/orders/${id}`)
  } catch (err) {
    if (err?.name === 'TypeError') {
      return getMockOrderById(id, user)
    }
    throw err
  }
}

export async function changeOrderStatus(id, status, user = null) {
  if (isMockSession()) {
    return updateMockOrderStatus(id, status, user)
  }

  try {
    return await api.patch(`/orders/${id}/status`, { status })
  } catch (err) {
    if (err?.name === 'TypeError') {
      return updateMockOrderStatus(id, status, user)
    }
    throw err
  }
}
