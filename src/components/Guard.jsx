import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { getDefaultRoute } from '../config/navigation'
import { useAuth } from '../context/AuthContext'
import Button from './ui/Button'
import { LoadingState } from './ui/StateView'

export default function Guard({ permission, children }) {
  const { user, loading, can } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoadingState message="Sessiya tekshirilmoqda..." />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (permission && !can(permission)) {
    const fallbackPath = getDefaultRoute(user)
    return (
      <div className="mx-auto my-12 max-w-md rounded-2xl bg-white p-8 text-center shadow-sm dark:bg-slate-800">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FF5B5B]/10 text-[#FF5B5B]">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h2 className="text-xl font-bold text-[#464255] dark:text-slate-100">
          Ruxsat yo‘q
        </h2>
        <p className="mt-2 text-sm text-[#A3A3A3] dark:text-slate-400">
          Sizning rolingizda bu bo‘limni ko‘rish huquqi mavjud emas.
        </p>
        {fallbackPath !== location.pathname && fallbackPath !== '/unauthorized' && (
          <div className="mt-6">
            <Button onClick={() => navigate(fallbackPath, { replace: true })}>
              Asosiy bo‘limga qaytish
            </Button>
          </div>
        )}
      </div>
    )
  }

  return children
}
