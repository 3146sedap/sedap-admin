import { ArrowRight, Receipt } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PERMISSIONS } from '../../config/permissions'
import { useAuth } from '../../context/AuthContext'
import { formatCurrency, formatDateTime, getInitials } from '../../lib/format'
import {
  Button,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  StatusBadge,
} from '../ui'

export default function RecentOrdersCard({ items = [] }) {
  const navigate = useNavigate()
  const { can } = useAuth()

  if (!items.length) return null

  const canOpenOrders = can(PERMISSIONS.ORDERS_READ)

  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2D9CDB]/12 text-[#2D9CDB]">
            <Receipt className="h-4.5 w-4.5" />
          </div>
          <div>
            <CardTitle>So'nggi buyurtmalar</CardTitle>
            <CardDescription>Oxirgi kelib tushgan buyurtmalar holati</CardDescription>
          </div>
        </div>

        {canOpenOrders && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/orders')}
          >
            Barchasi
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        )}
      </CardHeader>

      <div className="flex-1 divide-y divide-slate-100 dark:divide-slate-700/70">
        {items.map((order) => (
          <div
            key={order.id}
            onClick={canOpenOrders ? () => navigate(`/orders/${order.id}`) : undefined}
            role={canOpenOrders ? 'button' : undefined}
            tabIndex={canOpenOrders ? 0 : undefined}
            onKeyDown={
              canOpenOrders
                ? (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      navigate(`/orders/${order.id}`)
                    }
                  }
                : undefined
            }
            className={`-mx-2 flex flex-wrap items-center justify-between gap-3 rounded-xl px-2 py-3 transition-colors sm:flex-nowrap ${
              canOpenOrders
                ? 'cursor-pointer hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00B074] dark:hover:bg-slate-700/40'
                : ''
            }`}
          >
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#2D9CDB]/12 text-xs font-bold text-[#2D9CDB]">
                {getInitials(order.customerName)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#464255] dark:text-slate-100">
                  #{order.id} · {order.customerName}
                </p>
                <p className="truncate text-xs text-[#A3A3A3] dark:text-slate-400">
                  {order.foodName} · {formatDateTime(order.createdAt)}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <span className="text-sm font-bold tabular-nums text-[#464255] dark:text-slate-100">
                {formatCurrency(order.total)}
              </span>
              <StatusBadge status={order.status} />
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
