import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Check,
  ChefHat,
  Clock,
  CreditCard,
  MapPin,
  PackageCheck,
  Phone,
  Truck,
  User,
  X,
} from 'lucide-react'
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  ErrorState,
  LoadingState,
  StatusBadge,
} from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useApi } from '../hooks/useApi'
import { formatCurrency, formatDateTime, getStatusMeta } from '../lib/format'
import { changeOrderStatus, fetchOrderById } from '../lib/ordersApi'

const ACTION_CONFIG = {
  ACCEPTED: { label: 'Qabul qilish', variant: 'secondary', icon: Check },
  COOKING: { label: 'Tayyorlashni boshlash', variant: 'outline', icon: ChefHat },
  ON_DELIVERY: { label: 'Yetkazishga chiqarish', variant: 'secondary', icon: Truck },
  DELIVERED: { label: 'Yetkazildi', variant: 'primary', icon: PackageCheck },
  CANCELED: { label: 'Bekor qilish', variant: 'danger', icon: X },
}

export default function OrderDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const [updating, setUpdating] = useState(false)
  const [actionError, setActionError] = useState(null)

  const { data: order, loading, error, refetch } = useApi(
    () => fetchOrderById(id, user),
    [id, user?.id]
  )

  const handleStatusChange = async (nextStatus) => {
    setUpdating(true)
    setActionError(null)
    try {
      await changeOrderStatus(id, nextStatus, user)
      await refetch()
    } catch (err) {
      setActionError(err?.message || "Holatni o'zgartirishda xatolik yuz berdi")
    } finally {
      setUpdating(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/orders">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Buyurtmalarga qaytish
          </Button>
        </Link>
      </div>

      {loading ? (
        <Card>
          <LoadingState message="Buyurtma yuklanmoqda..." />
        </Card>
      ) : error ? (
        <Card>
          <ErrorState message={error} onRetry={refetch} />
        </Card>
      ) : !order ? null : (
        <div className="space-y-5">
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-xl font-bold text-[#464255] dark:text-white">
                    Buyurtma #{order.id}
                  </h1>
                  <StatusBadge status={order.status} />
                </div>
                <p className="mt-1 text-xs text-[#A3A3A3] dark:text-slate-400">
                  {formatDateTime(order.createdAt)}
                </p>
              </div>

              {order.nextStatuses?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {order.nextStatuses.map((nextStatus) => {
                    const cfg = ACTION_CONFIG[nextStatus] || {
                      label: nextStatus,
                      variant: 'outline',
                      icon: Check,
                    }
                    const Icon = cfg.icon
                    return (
                      <Button
                        key={nextStatus}
                        size="sm"
                        variant={cfg.variant}
                        loading={updating}
                        onClick={() => handleStatusChange(nextStatus)}
                      >
                        <Icon className="h-4 w-4" />
                        {cfg.label}
                      </Button>
                    )
                  })}
                </div>
              )}
            </div>

            {actionError && (
              <div className="mt-4 rounded-xl bg-[#FF5B5B]/10 px-4 py-2.5 text-sm font-medium text-[#FF5B5B]">
                {actionError}
              </div>
            )}
          </Card>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <Card className="lg:col-span-1 space-y-4">
              <CardHeader className="mb-2">
                <CardTitle>Mijoz va yetkazib berish</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <p className="flex items-center gap-2.5 font-semibold text-[#464255] dark:text-slate-100">
                  <User className="h-4 w-4 shrink-0 text-[#00B074]" />
                  {order.customer?.name || "Noma'lum mijoz"}
                </p>
                <p className="flex items-center gap-2.5 text-[#464255]/80 dark:text-slate-300">
                  <Phone className="h-4 w-4 shrink-0 text-[#2D9CDB]" />
                  {order.phone || order.customer?.phone || '—'}
                </p>
                <p className="flex items-start gap-2.5 text-[#464255]/80 dark:text-slate-300">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FF5B5B]" />
                  <span>{order.address}</span>
                </p>
                <p className="flex items-center gap-2.5 text-[#464255]/80 dark:text-slate-300">
                  <CreditCard className="h-4 w-4 shrink-0 text-[#00B074]" />
                  <span>
                    To'lov: {order.paymentMethod === 'CARD' ? 'Karta orqali' : 'Naqd pul'}
                  </span>
                </p>
                {order.courier && (
                  <p className="flex items-center gap-2.5 text-[#464255]/80 dark:text-slate-300">
                    <Truck className="h-4 w-4 shrink-0 text-[#2D9CDB]" />
                    <span>
                      Kuryer: {order.courier.name}
                      {order.courier.phone ? ` (${order.courier.phone})` : ''}
                    </span>
                  </p>
                )}
                {order.note && (
                  <div className="rounded-xl bg-[#F3F2F7] p-3 text-xs text-[#464255] dark:bg-slate-900/60 dark:text-slate-300">
                    <span className="font-semibold">Izoh: </span>
                    {order.note}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Buyurtma tarkibi</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="divide-y divide-slate-100 dark:divide-slate-700/70">
                  {order.items?.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 py-3 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-[#464255] dark:text-slate-100">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#A3A3A3] dark:text-slate-400">
                          {formatCurrency(item.price)} × {item.quantity}
                        </p>
                      </div>
                      <p className="font-bold text-[#464255] dark:text-slate-100">
                        {formatCurrency(item.price * item.quantity)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="space-y-2 border-t border-slate-100 pt-3 text-sm dark:border-slate-700/70">
                  <div className="flex justify-between text-[#A3A3A3] dark:text-slate-400">
                    <span>Taomlar summasi</span>
                    <span>{formatCurrency(order.itemsTotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#A3A3A3] dark:text-slate-400">
                    <span>Yetkazib berish</span>
                    <span>{formatCurrency(order.deliveryFee)}</span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-[#464255] dark:text-white">
                    <span>Jami</span>
                    <span className="text-[#00B074]">{formatCurrency(order.total)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {order.history?.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Holat tarixi</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {order.history.map((entry) => {
                    const meta = getStatusMeta(entry.status)
                    return (
                      <div
                        key={entry.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm dark:bg-slate-900/50"
                      >
                        <div className="flex items-center gap-2.5">
                          <Clock className="h-4 w-4 text-[#A3A3A3]" />
                          <span className="font-semibold text-[#464255] dark:text-slate-200">
                            {meta.label}
                          </span>
                          {entry.changedBy?.name && (
                            <span className="text-xs text-[#A3A3A3]">
                              — {entry.changedBy.name}
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-[#A3A3A3]">
                          {formatDateTime(entry.createdAt)}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}
