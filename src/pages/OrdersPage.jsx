import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Check,
  ChefHat,
  PackageCheck,
  RefreshCw,
  RotateCcw,
  Search,
  Truck,
  X,
} from 'lucide-react'
import {
  Button,
  Card,
  Field,
  Pagination,
  StatusBadge,
  Table,
} from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useApi } from '../hooks/useApi'
import { formatCurrency, formatDateTime } from '../lib/format'
import { changeOrderStatus, fetchOrders } from '../lib/ordersApi'

const STATUS_TABS = [
  { value: 'ALL', label: 'Barchasi' },
  { value: 'NEW', label: 'Yangi' },
  { value: 'ACCEPTED', label: 'Qabul qilindi' },
  { value: 'COOKING', label: 'Tayyorlanmoqda' },
  { value: 'ON_DELIVERY', label: 'Yetkazilmoqda' },
  { value: 'DELIVERED', label: 'Yetkazildi' },
  { value: 'CANCELED', label: 'Bekor qilindi' },
]

const ACTION_CONFIG = {
  ACCEPTED: { label: 'Qabul qilish', variant: 'secondary', icon: Check },
  COOKING: { label: 'Tayyorlash', variant: 'outline', icon: ChefHat },
  ON_DELIVERY: { label: 'Yetkazishga', variant: 'secondary', icon: Truck },
  DELIVERED: { label: 'Yetkazildi', variant: 'primary', icon: PackageCheck },
  CANCELED: { label: 'Bekor qilish', variant: 'danger', icon: X },
}

const PAGE_LIMIT = 8

function summarizeItems(items = []) {
  if (!items.length) return 'Taomlar mavjud emas'
  const firstTwo = items
    .slice(0, 2)
    .map((item) => `${item.name} ×${item.quantity}`)
    .join(', ')
  if (items.length <= 2) return firstTwo
  return `${firstTwo} +${items.length - 2} ta`
}

export default function OrdersPage() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const [status, setStatus] = useState('ALL')
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [page, setPage] = useState(1)
  const [updatingId, setUpdatingId] = useState(null)
  const [actionError, setActionError] = useState(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput)
      setPage(1)
    }, 250)
    return () => clearTimeout(timer)
  }, [searchInput])

  const { data, loading, error, refetch } = useApi(
    () => fetchOrders({ status, search, from, to, page, limit: PAGE_LIMIT }, user),
    [status, search, from, to, page, user?.id]
  )

  const orders = data?.items || []
  const total = data?.total || 0
  const counts = data?.counts || {}

  const handleStatusChange = useCallback(
    async (e, orderId, nextStatus) => {
      e.stopPropagation()
      setUpdatingId(orderId)
      setActionError(null)
      try {
        await changeOrderStatus(orderId, nextStatus, user)
        await refetch()
      } catch (err) {
        setActionError(err?.message || "Holatni o'zgartirishda xatolik yuz berdi")
      } finally {
        setUpdatingId(null)
      }
    },
    [refetch, user]
  )

  const handleResetFilters = () => {
    setStatus('ALL')
    setSearchInput('')
    setSearch('')
    setFrom('')
    setTo('')
    setPage(1)
  }

  const hasFilters = status !== 'ALL' || Boolean(searchInput) || Boolean(from) || Boolean(to)

  const columns = useMemo(
    () => [
      {
        key: 'id',
        title: 'ID',
        render: (row) => (
          <div>
            <p className="font-bold text-[#464255] dark:text-white">#{row.id}</p>
            <p className="text-xs text-[#A3A3A3] dark:text-slate-400">
              {formatDateTime(row.createdAt)}
            </p>
          </div>
        ),
      },
      {
        key: 'customer',
        title: 'Mijoz',
        render: (row) => (
          <div className="min-w-[150px]">
            <p className="font-semibold text-[#464255] dark:text-slate-100">
              {row.customer?.name || "Noma'lum mijoz"}
            </p>
            <p className="text-xs text-[#A3A3A3] dark:text-slate-400">
              {row.phone || row.customer?.phone || '—'}
            </p>
          </div>
        ),
      },
      {
        key: 'items',
        title: 'Taomlar',
        render: (row) => (
          <div className="max-w-[230px]">
            <p className="truncate font-medium text-[#464255] dark:text-slate-200">
              {summarizeItems(row.items)}
            </p>
            <p className="truncate text-xs text-[#A3A3A3] dark:text-slate-400">
              {row.address}
            </p>
          </div>
        ),
      },
      {
        key: 'total',
        title: 'Summa',
        render: (row) => (
          <div>
            <p className="font-bold text-[#00B074]">{formatCurrency(row.total)}</p>
            <p className="text-xs text-[#A3A3A3] dark:text-slate-400">
              {row.paymentMethod === 'CARD' ? 'Karta' : 'Naqd'}
            </p>
          </div>
        ),
      },
      {
        key: 'status',
        title: 'Holat',
        render: (row) => <StatusBadge status={row.status} />,
      },
      {
        key: 'actions',
        title: 'Amallar',
        align: 'right',
        render: (row) => {
          const nextStatuses = row.nextStatuses || []
          if (!nextStatuses.length) {
            return <span className="text-xs text-[#A3A3A3]">—</span>
          }

          return (
            <div className="flex flex-wrap justify-end gap-1.5">
              {nextStatuses.map((nextStatus) => {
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
                    loading={updatingId === row.id}
                    onClick={(e) => handleStatusChange(e, row.id, nextStatus)}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {cfg.label}
                  </Button>
                )
              })}
            </div>
          )
        },
      },
    ],
    [updatingId, handleStatusChange]
  )

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#464255] dark:text-white">
            Buyurtmalar
          </h1>
          <p className="text-sm text-[#A3A3A3] dark:text-slate-400">
            Buyurtmalarni kuzatish, filtrlash va holatini boshqarish
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={() => refetch()} loading={loading}>
          <RefreshCw className="h-4 w-4" />
          Yangilash
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => {
          const active = status === tab.value
          const count = counts[tab.value]
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => {
                setStatus(tab.value)
                setPage(1)
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#00B074] text-white shadow-sm shadow-[#00B074]/20'
                  : 'bg-white text-[#464255] hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <span>{tab.label}</span>
              {typeof count === 'number' && (
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[11px] ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-100 text-[#464255] dark:bg-slate-700 dark:text-slate-300'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      <Card className="space-y-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end">
          <div className="md:col-span-5">
            <Field
              label="Qidirish"
              placeholder="#ID, mijoz ismi, telefon yoki manzil..."
              icon={Search}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>

          <div className="md:col-span-3">
            <Field
              label="Dan"
              type="date"
              value={from}
              onChange={(e) => {
                setFrom(e.target.value)
                setPage(1)
              }}
            />
          </div>

          <div className="md:col-span-3">
            <Field
              label="Gacha"
              type="date"
              value={to}
              onChange={(e) => {
                setTo(e.target.value)
                setPage(1)
              }}
            />
          </div>

          <div className="md:col-span-1 flex justify-end">
            {hasFilters && (
              <Button
                variant="ghost"
                size="md"
                onClick={handleResetFilters}
                title="Filtrlarni tozalash"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        {actionError && (
          <div className="rounded-xl bg-[#FF5B5B]/10 px-4 py-2.5 text-sm font-medium text-[#FF5B5B]">
            {actionError}
          </div>
        )}

        <Table
          columns={columns}
          data={orders}
          loading={loading}
          error={error}
          onRetry={refetch}
          onRowClick={(row) => navigate(`/orders/${row.id}`)}
          emptyTitle="Buyurtmalar topilmadi"
          emptyMessage="Tanlangan filtrlar bo'yicha hozircha buyurtma mavjud emas."
        />

        <Pagination
          page={page}
          limit={PAGE_LIMIT}
          total={total}
          onPageChange={setPage}
        />
      </Card>
    </div>
  )
}
