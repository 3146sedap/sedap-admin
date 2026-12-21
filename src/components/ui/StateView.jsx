import { AlertTriangle, Inbox, Loader2, RefreshCw } from 'lucide-react'
import Button from './Button'

export function LoadingState({ message = 'Yuklanmoqda...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
      <Loader2 className="h-8 w-8 animate-spin text-[#00B074]" />
      <p className="text-sm font-medium text-[#A3A3A3] dark:text-slate-400">
        {message}
      </p>
    </div>
  )
}

export function ErrorState({
  title = "Ma'lumot yuklanmadi",
  message = "Xatolik yuz berdi. Qayta urinib ko'ring.",
  onRetry,
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FF5B5B]/12 text-[#FF5B5B]">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <div className="space-y-1">
        <h4 className="text-base font-bold text-[#464255] dark:text-slate-100">
          {title}
        </h4>
        <p className="max-w-sm text-sm text-[#A3A3A3] dark:text-slate-400">
          {message}
        </p>
      </div>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="mt-1">
          <RefreshCw className="h-3.5 w-3.5" />
          Qayta urinish
        </Button>
      )}
    </div>
  )
}

export function EmptyState({
  title = "Ma'lumot topilmadi",
  message = "Hozircha bu bo'limda hech narsa yo'q.",
  action,
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-[#A3A3A3] dark:bg-slate-700/60 dark:text-slate-400">
        <Inbox className="h-6 w-6" />
      </div>
      <div className="space-y-1">
        <h4 className="text-base font-bold text-[#464255] dark:text-slate-100">
          {title}
        </h4>
        <p className="max-w-sm text-sm text-[#A3A3A3] dark:text-slate-400">
          {message}
        </p>
      </div>
      {action && <div className="mt-1">{action}</div>}
    </div>
  )
}
