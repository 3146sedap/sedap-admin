import mockAuth from '../data/mockAuth.json'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'
const USE_MOCK_AUTH = import.meta.env.VITE_USE_MOCK !== 'false'

const TOKEN_STORAGE_KEY = 'sedap_token'
const USER_STORAGE_KEY = 'sedap_user'

export class ApiError extends Error {
  constructor(message, status = 500, details = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY)
}

export function setStoredSession(token, user) {
  if (token) localStorage.setItem(TOKEN_STORAGE_KEY, token)
  if (user) localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user))
}

export function clearStoredSession() {
  localStorage.removeItem(TOKEN_STORAGE_KEY)
  localStorage.removeItem(USER_STORAGE_KEY)
}

function sanitizeMockUser(record) {
  const { password: _ignored, ...safeUser } = record
  return safeUser
}

function resolveMockUser(identifier) {
  const normalized = String(identifier || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()
  if (!normalized) return null

  return (
    mockAuth.users.find((u) => {
      const fullName = u.name.trim().replace(/\s+/g, ' ').toLowerCase()
      const nameParts = fullName.split(' ')
      const email = u.email.toLowerCase()
      const roleKey = u.role?.key?.toLowerCase()
      return (
        email === normalized ||
        fullName === normalized ||
        nameParts.includes(normalized) ||
        roleKey === normalized
      )
    }) || null
  )
}

function mockLogin(identifier, password) {
  const found = resolveMockUser(identifier)
  if (!found || found.password !== password) {
    throw new ApiError("Ism/email yoki parol noto'g'ri", 401)
  }
  if (!found.isActive) {
    throw new ApiError('Hisobingiz bloklangan. Rahbariyatga murojaat qiling.', 403)
  }
  const hasAdminAccess =
    found.role?.key === 'owner' || found.permissions?.includes('admin.access')
  if (!hasAdminAccess) {
    throw new ApiError('Admin panelga kirish ruxsati yo‘q', 403)
  }
  const user = sanitizeMockUser(found)
  const token = `mock-jwt.${user.id}.${Date.now()}`
  return { token, user }
}

function mockMe() {
  const token = getStoredToken()
  if (!token) throw new ApiError('Avtorizatsiya talab qilinadi', 401)

  const cached = localStorage.getItem(USER_STORAGE_KEY)
  if (cached) {
    try {
      const parsed = JSON.parse(cached)
      const fresh = mockAuth.users.find((u) => u.id === parsed.id)
      if (fresh) return sanitizeMockUser(fresh)
    } catch {
      // ignore corrupted storage
    }
  }
  throw new ApiError('Sessiya muddati tugagan', 401)
}

async function request(path, options = {}) {
  const token = getStoredToken()
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  })

  const isJson = response.headers.get('content-type')?.includes('application/json')
  const payload = isJson ? await response.json() : null

  if (!response.ok) {
    if (response.status === 401) {
      clearStoredSession()
    }
    throw new ApiError(
      payload?.error || `Server xatosi (${response.status})`,
      response.status,
      payload?.details || null
    )
  }

  return payload
}

export const api = {
  get: (path, options) => request(path, { ...options, method: 'GET' }),
  post: (path, body, options) =>
    request(path, { ...options, method: 'POST', body: JSON.stringify(body) }),
  patch: (path, body, options) =>
    request(path, { ...options, method: 'PATCH', body: JSON.stringify(body) }),
  delete: (path, options) => request(path, { ...options, method: 'DELETE' }),

  auth: {
    async login(identifier, password) {
      const matchedEmail = !String(identifier || '').includes('@')
        ? resolveMockUser(identifier)?.email || identifier
        : identifier

      if (!USE_MOCK_AUTH) {
        return request('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email: matchedEmail, password }),
        })
      }

      try {
        return await request('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email: matchedEmail, password }),
        })
      } catch (err) {
        if (err instanceof ApiError) throw err
        // Backend hali ishga tushirilmagan bo'lsa, vaqtinchalik JSON dan foydalanamiz
        await new Promise((r) => setTimeout(r, 350))
        return mockLogin(identifier, password)
      }
    },

    async me() {
      if (!USE_MOCK_AUTH) {
        return request('/auth/me', { method: 'GET' })
      }

      try {
        return await request('/auth/me', { method: 'GET' })
      } catch (err) {
        if (err instanceof ApiError) throw err
        return mockMe()
      }
    },
  },
}
