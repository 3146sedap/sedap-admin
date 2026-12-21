// Calendar API layer.
// README talabi: backend bilan faqat lib/api.js orqali ishlash.
// Backend tayyor bo'lganda USE_MOCK_DATA ni false qilib, endpoint/maydon nomlarini moslang.

import { api } from './api'
import initialMockEvents from '../data/mockCalendarEvents.json'

const USE_MOCK_DATA = true

let mockStore = initialMockEvents.map((item) => ({ ...item }))

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function generateId() {
  return `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
}

export async function fetchCalendarEvents(params = {}) {
  if (!USE_MOCK_DATA) {
    const query = new URLSearchParams(params).toString()
    return api.get(`/calendar${query ? `?${query}` : ''}`)
  }

  await wait(240)
  return mockStore.map((item) => ({ ...item }))
}

export async function createCalendarEvent(payload) {
  if (!USE_MOCK_DATA) {
    return api.post('/calendar', payload)
  }

  await wait(150)
  const newEvent = {
    ...payload,
    id: generateId(),
  }
  mockStore = [...mockStore, newEvent]
  return { ...newEvent }
}

export async function updateCalendarEvent(id, payload) {
  if (!USE_MOCK_DATA) {
    return api.patch(`/calendar/${id}`, payload)
  }

  await wait(150)
  let updated = null
  mockStore = mockStore.map((item) => {
    if (item.id === id) {
      updated = { ...item, ...payload, id }
      return updated
    }
    return item
  })

  if (!updated) {
    throw new Error('Tadbir topilmadi.')
  }

  return { ...updated }
}

export async function deleteCalendarEvent(id) {
  if (!USE_MOCK_DATA) {
    return api.delete(`/calendar/${id}`)
  }

  await wait(150)
  mockStore = mockStore.filter((item) => item.id !== id)
  return { id }
}
