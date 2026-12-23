import { useNavigate } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { Button } from '../components/ui'
import { getDefaultRoute } from '../config/navigation'
import { useAuth } from '../context/AuthContext'

export default function NotFoundPage() {
  const navigate = useNavigate()
  const { user } = useAuth()

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#00B074]/12 text-[#00B074]">
        <Compass className="h-8 w-8" />
      </div>
      <h1 className="text-3xl font-extrabold text-[#464255] dark:text-white">
        404 — Sahifa topilmadi
      </h1>
      <p className="mt-2 max-w-md text-sm text-[#A3A3A3] dark:text-slate-400">
        Siz qidirayotgan manzil mavjud emas yoki o‘chirilgan bo‘lishi mumkin.
      </p>
      <Button
        className="mt-6"
        onClick={() => navigate(getDefaultRoute(user), { replace: true })}
      >
        Asosiy sahifaga qaytish
      </Button>
    </div>
  )
}
