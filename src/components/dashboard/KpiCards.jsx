import {
  PackageCheck,
  ShoppingBag,
  TrendingDown,
  TrendingUp,
  Wallet,
  XCircle,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PERMISSIONS } from '../../config/permissions'
import { useAuth } from '../../context/AuthContext'
import { Card } from '../ui'
import { formatCurrency } from '../../lib/format'

const CARD_STYLES = {
  'total-orders': {
    icon: ShoppingBag,
    iconBg: 'bg-[#00B074]/12 dark:bg-[#00B074]/20',
    iconColor: 'text-[#00B074]',
    accentBar: 'bg-[#00B074]',
    href: '/orders',
    permission: PERMISSIONS.ORDERS_READ,
  },
  'total-delivered': {
    icon: PackageCheck,
    iconBg: 'bg-[#2D9CDB]/12 dark:bg-[#2D9CDB]/20',
    iconColor: 'text-[#2D9CDB]',
    accentBar: 'bg-[#2D9CDB]',
    href: '/orders',
    permission: PERMISSIONS.ORDERS_READ,
  },
  'total-canceled': {
    icon: XCircle,
    iconBg: 'bg-[#FF5B5B]/12 dark:bg-[#FF5B5B]/20',
    iconColor: 'text-[#FF5B5B]',
    accentBar: 'bg-[#FF5B5B]',
    href: '/orders',
    permission: PERMISSIONS.ORDERS_READ,
  },
  'total-revenue': {
    icon: Wallet,
    iconBg: 'bg-[#F7C604]/18 dark:bg-[#F7C604]/20',
    iconColor: 'text-[#C99A00] dark:text-[#F7C604]',
    accentBar: 'bg-[#F7C604]',
    href: '/analytics',
    permission: PERMISSIONS.ANALYTICS_READ,
  },
}

function formatKpiValue(item) {
  if (item.type === 'currency') {
    const num = Number(item.value) || 0
    if (num >= 1_000_000_000) {
      return `${(num / 1_000_000_000).toFixed(1).replace('.0', '').replace('.', ',')} mlrd so'm`
    }
    if (num >= 1_000_000) {
      return `${(num / 1_000_000).toFixed(1).replace('.0', '').replace('.', ',')} mln so'm`
    }
    return formatCurrency(num)
  }
  return new Intl.NumberFormat('uz-UZ').format(Number(item.value) || 0)
}

export default function KpiCards({ items = [] }) {
  const navigate = useNavigate()
  const { can } = useAuth()

  if (!items.length) return null

  return (
    <section
      aria-label="Asosiy ko'rsatkichlar"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {items.map((item) => {
        const style = CARD_STYLES[item.id] || CARD_STYLES['total-orders']
        const Icon = style.icon
        const isUp = item.trend === 'up'
        const TrendIcon = isUp ? TrendingUp : TrendingDown
        const exactTitle =
          item.type === 'currency' ? formatCurrency(item.value) : undefined
        const canNavigate = style.href && can(style.permission)

        return (
          <Card
            key={item.id}
            role={canNavigate ? 'button' : undefined}
            tabIndex={canNavigate ? 0 : undefined}
            onClick={canNavigate ? () => navigate(style.href) : undefined}
            onKeyDown={
              canNavigate
                ? (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      navigate(style.href)
                    }
                  }
                : undefined
            }
            className={`relative flex items-center gap-3.5 overflow-hidden p-4 transition-all duration-150 sm:p-5 ${
              canNavigate
                ? 'cursor-pointer hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00B074]'
                : ''
            }`}
            title={exactTitle}
          >
            <span
              className={`absolute inset-x-0 top-0 h-1 ${style.accentBar}`}
              aria-hidden="true"
            />
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full sm:h-13 sm:w-13 ${style.iconBg} ${style.iconColor}`}
            >
              <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xl font-bold leading-tight tracking-tight tabular-nums text-[#464255] sm:text-2xl dark:text-slate-100">
                {formatKpiValue(item)}
              </p>
              <p className="mt-0.5 truncate text-sm font-medium text-[#464255]/80 dark:text-slate-300">
                {item.label}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ${
                    isUp
                      ? 'bg-[#00B074]/12 text-[#00B074]'
                      : 'bg-[#FF5B5B]/12 text-[#FF5B5B]'
                  }`}
                >
                  <TrendIcon className="h-3 w-3" />
                  {isUp ? '+' : '-'}
                  {Math.abs(Number(item.changePercent) || 0)}%
                </span>
                <span className="truncate text-[#A3A3A3] dark:text-slate-400">
                  ({item.period})
                </span>
              </div>
            </div>
          </Card>
        )
      })}
    </section>
  )
}
