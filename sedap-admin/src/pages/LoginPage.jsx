import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  Eye,
  EyeOff,
  Lock,
  Moon,
  Sun,
  User,
  UtensilsCrossed,
} from 'lucide-react'
import { NAV_ITEMS, getDefaultRoute } from '../config/navigation'
import { can as checkPermission } from '../config/permissions'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import mockAuth from '../data/mockAuth.json'
import { Button, Card, Field } from '../components/ui'

export default function LoginPage() {
  const { user, loading: authLoading, login } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  if (!authLoading && user) {
    return <Navigate to={getDefaultRoute(user)} replace />
  }

  const validate = () => {
    const trimmed = identifier.trim()
    const nextErrors = {}

    if (!trimmed) {
      nextErrors.identifier = 'Ism yoki email manzilini kiriting'
    } else if (trimmed.includes('@') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      nextErrors.identifier = "Email formati noto'g'ri"
    } else if (trimmed.length < 2) {
      nextErrors.identifier = "Kamida 2 ta belgi kiriting"
    }

    if (!password) {
      nextErrors.password = 'Parolni kiriting'
    } else if (password.length < 6) {
      nextErrors.password = "Parol kamida 6 ta belgidan iborat bo'lishi kerak"
    }

    setFieldErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!validate()) return

    setSubmitting(true)
    try {
      const normalizedId = identifier.trim().replace(/\s+/g, ' ')
      const loggedInUser = await login(normalizedId, password)
      const requestedPath = location.state?.from?.pathname
      const requestedItem = NAV_ITEMS.find(
        (item) =>
          requestedPath === item.path ||
          requestedPath?.startsWith(`${item.path}/`)
      )
      const canOpenRequested =
        requestedPath &&
        requestedPath !== '/login' &&
        (!requestedItem || checkPermission(loggedInUser, requestedItem.permission))

      const target = canOpenRequested
        ? requestedPath
        : getDefaultRoute(loggedInUser)

      navigate(target, { replace: true })
    } catch (err) {
      setError(err?.message || "Tizimga kirishda xatolik yuz berdi")
    } finally {
      setSubmitting(false)
    }
  }

  const fillDemoAccount = (demoUser) => {
    setIdentifier(demoUser.name)
    setPassword(demoUser.password)
    setFieldErrors({})
    setError('')
  }

  const isSelectedDemo = (demoUser) => {
    const current = identifier.trim().replace(/\s+/g, ' ').toLowerCase()
    if (!current) return false
    const fullName = demoUser.name.trim().replace(/\s+/g, ' ').toLowerCase()
    const nameParts = fullName.split(' ')
    return (
      current === fullName ||
      nameParts.includes(current) ||
      current === demoUser.email.toLowerCase() ||
      current === demoUser.role?.key?.toLowerCase()
    )
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#F3F2F7] px-4 py-8 text-[#464255] dark:bg-slate-900 dark:text-slate-100">
      {/* Tema almashtirgich */}
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={theme === 'dark' ? "Yorug' rejim" : "Qorong'i rejim"}
        className="fixed top-4 right-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#464255] shadow-sm transition hover:bg-slate-50 cursor-pointer dark:bg-slate-800 dark:text-[#F7C604] dark:hover:bg-slate-700"
      >
        {theme === 'dark' ? (
          <Sun className="h-5 w-5" />
        ) : (
          <Moon className="h-5 w-5" />
        )}
      </button>

      <div className="w-full max-w-[440px]">
        {/* Yuqori brend qismi */}
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#00B074] text-white shadow-lg shadow-[#00B074]/25">
            <UtensilsCrossed className="h-7 w-7" />
          </div>
          <div className="inline-flex items-baseline gap-0.5">
            <h1 className="text-4xl font-extrabold tracking-tight text-[#464255] dark:text-white">
              Sedap
            </h1>
            <span className="text-4xl font-extrabold text-[#00B074]">.</span>
          </div>
          <p className="mt-1 text-sm font-medium text-[#A3A3A3] dark:text-slate-400">
            Restoran xodimlari uchun boshqaruv paneliga kirish
          </p>
        </div>

        {/* Kirish formasi */}
        <Card className="p-6 sm:p-8">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-[#464255] dark:text-white">
              Xush kelibsiz!
            </h2>
            <p className="mt-1 text-sm text-[#A3A3A3] dark:text-slate-400">
              Admin panelga kirish uchun ismingiz (yoki email) va parolni kiriting
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#FF5B5B]/30 bg-[#FF5B5B]/10 px-3.5 py-3 text-sm font-medium text-[#FF5B5B]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <Field
              label="Ism yoki Email"
              name="identifier"
              type="text"
              autoComplete="username"
              autoFocus
              disabled={submitting}
              placeholder="Raxmonov Abdulloh yoki manager@sedap.uz"
              icon={User}
              value={identifier}
              error={fieldErrors.identifier}
              aria-invalid={Boolean(fieldErrors.identifier)}
              onChange={(e) => {
                setIdentifier(e.target.value)
                if (fieldErrors.identifier) {
                  setFieldErrors((prev) => ({ ...prev, identifier: '' }))
                }
              }}
            />

            <Field
              label="Parol"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="••••••••"
              disabled={submitting}
              icon={Lock}
              value={password}
              error={fieldErrors.password}
              aria-invalid={Boolean(fieldErrors.password)}
              onChange={(e) => {
                setPassword(e.target.value)
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: '' }))
                }
              }}
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Parolni yashirish' : "Parolni ko'rsatish"}
                  className="text-[#A3A3A3] hover:text-[#464255] cursor-pointer dark:hover:text-slate-200"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              }
            />

            <Button
              type="submit"
              size="lg"
              loading={submitting}
              className="mt-2 w-full"
            >
              Kirish
            </Button>
          </form>

          {/* Vaqtinchalik JSON demo hisoblar */}
          <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-700/70">
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#A3A3A3] dark:text-slate-400">
              Demo hisoblar (vaqtinchalik JSON)
            </p>
            <div className="flex flex-wrap gap-2">
              {mockAuth.users.map((demoUser) => (
                <button
                  key={demoUser.id}
                  type="button"
                  title={`${demoUser.name} (${demoUser.email})`}
                  onClick={() => fillDemoAccount(demoUser)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    isSelectedDemo(demoUser)
                      ? 'border-[#00B074] bg-[#00B074]/12 text-[#00B074]'
                      : 'border-slate-200 bg-slate-50 text-[#464255] hover:border-[#00B074]/50 hover:text-[#00B074] dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300'
                  }`}
                >
                  {demoUser.role.name}
                </button>
              ))}
            </div>
            <p className="mt-2.5 text-[11px] leading-relaxed text-[#A3A3A3] dark:text-slate-400">
              Ism (masalan <span className="font-semibold text-[#464255] dark:text-slate-200">Raxmonov Abdulloh</span>) yoki email (<span className="font-semibold text-[#464255] dark:text-slate-200">manager@sedap.uz</span>) va parolingizni kiriting.
            </p>
          </div>
        </Card>
      </div>
    </div>
  )
}
