import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { can as checkPermission } from '../config/permissions'
import {
  api,
  clearStoredSession,
  getStoredToken,
  setStoredSession,
} from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => getStoredToken())
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()))

  const refreshMe = useCallback(async () => {
    if (!getStoredToken()) {
      setUser(null)
      setLoading(false)
      return null
    }
    setLoading(true)
    try {
      const me = await api.auth.me()
      setUser(me)
      return me
    } catch {
      clearStoredSession()
      setToken(null)
      setUser(null)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    const initialToken = getStoredToken()
    if (!initialToken) return undefined

    api.auth
      .me()
      .then((me) => {
        if (active) setUser(me)
      })
      .catch(() => {
        clearStoredSession()
        if (active) {
          setToken(null)
          setUser(null)
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (email, password) => {
    const result = await api.auth.login(email, password)
    setStoredSession(result.token, result.user)
    setToken(result.token)
    setUser(result.user)
    return result.user
  }, [])

  const logout = useCallback(() => {
    clearStoredSession()
    setToken(null)
    setUser(null)
  }, [])

  const can = useCallback(
    (permission) => checkPermission(user, permission),
    [user]
  )

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user),
        login,
        logout,
        can,
        refreshMe,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth AuthProvider ichida ishlatilishi kerak')
  return ctx
}
