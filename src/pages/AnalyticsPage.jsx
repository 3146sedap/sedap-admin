import { useMemo, useState } from 'react'
import {
  CreditCard,
  Download,
  Heart,
  ShoppingBag,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  StatusBadge,
} from '../components/ui'
import CategoryPieChart from '../components/analytics/CategoryPieChart'
import OrdersChart from '../components/analytics/OrdersChart'
import RevenueChart from '../components/analytics/RevenueChart'
import TopDishesSection from '../components/analytics/TopDishesSection'
import fallbackAnalytics from '../data/analytics.json'
import { useApi } from '../hooks/useApi'
import { ApiError, api } from '../lib/api'
import { formatCurrency } from '../lib/format'

const PERIOD_OPTIONS = [
  { key: 'daily', label: '7 kun', description: 'Oxirgi 7 kun' },
  { key: 'weekly', label: '8 hafta', description: 'Oxirgi 8 hafta' },
  { key: 'monthly', label: '12 oy', description: 'Oxirgi 12 oy' },
]

function formatCompactMoney(amount) {
  const num = Number(amount) || 0
  if (num >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(1)} mlrd so'm`
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(num >= 100_000_000 ? 0 : 1)} mln so'm`
  return formatCurrency(num)
}

function DeltaBadge({ value }) {
  const num = Number(value) || 0
  const positive = num >= 0
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums ${
        positive
          ? 'bg-[#00B074]/12 text-[#00B074]'
          : 'bg-[#FF5B5B]/12 text-[#FF5B5B]'
      }`}
    >
      {positive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
      {positive ? '+' : ''}
      {num.toFixed(1)}%
    </span>
  )
}

export default function AnalyticsPage() {
  const [period, setPeriod] = useState('daily')

  const { data, loading, error, refetch } = useApi(async () => {
    try {
      const res = await api.get(`/analytics?period=${encodeURIComponent(period)}`)
      return { payload: res, isFallback: false }
    } catch (err) {
      if (err instanceof ApiError) throw err
      return {
        payload: fallbackAnalytics[period] || null,
        isFallback: true,
      }
    }
  }, [period])

  const periodMeta =
    PERIOD_OPTIONS.find((item) => item.key === period) || PERIOD_OPTIONS[0]
  const payload = data?.payload
  const series = useMemo(() => payload?.series || [], [payload])
  const topDishes = useMemo(() => payload?.topDishes || [], [payload])

  const summary = useMemo(() => {
    const totalOrders = series.reduce((sum, item) => sum + (Number(item.orders) || 0), 0)
    const totalRevenue = series.reduce((sum, item) => sum + (Number(item.revenue) || 0), 0)
    const avgCheck = totalOrders > 0 ? totalRevenue / totalOrders : 0
    const topDish = [...topDishes].sort((a, b) => (b.orders || 0) - (a.orders || 0))[0] || null
    return { totalOrders, totalRevenue, avgCheck, topDish }
  }, [series, topDishes])

  function handleExportCsv() {
    if (!series.length) return
    const header = ['Davr', 'Bajarilgan buyurtmalar', 'Bekor qilingan', "Tushum (so'm)"]
    const rows = series.map((item) => [
      item.fullLabel || item.label,
      item.orders,
      item.canceled ?? 0,
      item.revenue,
    ])
    const csv = [header, ...rows].map((row) => row.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `sedap-analytics-${period}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const kpiCards = [
    {
      key: 'orders',
      label: 'Jami buyurtmalar',
      value: new Intl.NumberFormat('uz-UZ').format(summary.totalOrders),
      sub: 'oldingi davrga nisbatan',
      delta: payload?.ordersDelta ?? 0,
      icon: ShoppingBag,
      iconClass: 'bg-[#2D9CDB]/12 text-[#2D9CDB]',
    },
    {
      key: 'revenue',
      label: 'Umumiy tushum',
      value: formatCompactMoney(summary.totalRevenue),
      title: formatCurrency(summary.totalRevenue),
      sub: 'oldingi davrga nisbatan',
      delta: payload?.revenueDelta ?? 0,
      icon: Wallet,
      iconClass: 'bg-[#00B074]/12 text-[#00B074]',
    },
    {
      key: 'avgCheck',
      label: "O'rtacha chek",
      value: formatCurrency(summary.avgCheck),
      sub: 'har bir buyurtma uchun',
      delta: payload?.avgCheckDelta ?? 0,
      icon: CreditCard,
      iconClass: 'bg-[#F7C604]/18 text-[#9c7b00] dark:text-[#F7C604]',
    },
    {
      key: 'topDish',
      label: 'Eng sevimli taom',
      value: summary.topDish?.name || '—',
      sub: summary.topDish
        ? `${new Intl.NumberFormat('uz-UZ').format(summary.topDish.orders)} ta buyurtma`
        : '',
      delta: summary.topDish?.growth ?? 0,
      icon: Heart,
      iconClass: 'bg-[#FF5B5B]/12 text-[#FF5B5B]',
      compact: true,
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-[#464255] dark:text-slate-100">
              Analytics
            </h1>
            {data?.isFallback && <StatusBadge status="ACTIVE" label="Demo ma'lumot" />}
          </div>
          <p className="mt-1 text-sm text-[#A3A3A3] dark:text-slate-400">
            Buyurtma va tushum grafiklari, ko'p sotilgan, trenddagi va sevimli taomlar
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-xl bg-white p-1 shadow-[0_4px_20px_rgba(0,0,0,0.03)] dark:bg-slate-800 dark:ring-1 dark:ring-slate-700/70">
            {PERIOD_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setPeriod(opt.key)}
                className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  period === opt.key
                    ? 'bg-[#00B074] text-white shadow-sm shadow-[#00B074]/20'
                    : 'text-[#464255] hover:bg-[#F3F2F7] dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCsv}
            disabled={!series.length}
            className="h-9"
          >
            <Download className="h-4 w-4" />
            CSV yuklash
          </Button>
        </div>
      </div>

      {loading && (
        <Card>
          <LoadingState message="Tahlil ma'lumotlari yuklanmoqda..." />
        </Card>
      )}

      {!loading && error && (
        <Card>
          <ErrorState message={error} onRetry={refetch} />
        </Card>
      )}

      {!loading && !error && series.length === 0 && topDishes.length === 0 && (
        <Card>
          <EmptyState
            title="Hozircha ma'lumot yo'q"
            message="Tanlangan davr bo'yicha buyurtmalar va tushum ma'lumotlari topilmadi."
          />
        </Card>
      )}

      {!loading && !error && (series.length > 0 || topDishes.length > 0) && (
        <>
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {kpiCards.map((item) => {
              const Icon = item.icon
              return (
                <Card key={item.key} className="transition-shadow hover:shadow-md">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.iconClass}`}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <DeltaBadge value={item.delta} />
                  </div>
                  <p className="text-xs font-medium text-[#A3A3A3] dark:text-slate-400">
                    {item.label}
                  </p>
                  <p
                    title={item.title || item.value}
                    className={`mt-1 truncate font-bold text-[#464255] tabular-nums dark:text-slate-100 ${
                      item.compact ? 'text-lg' : 'text-2xl'
                    }`}
                  >
                    {item.value}
                  </p>
                  <p className="mt-1 text-xs text-[#A3A3A3] dark:text-slate-400">
                    {item.sub}
                  </p>
                </Card>
              )
            })}
          </section>

          <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <RevenueChart series={series} periodLabel={periodMeta.description} />
            <OrdersChart series={series} periodLabel={periodMeta.description} />
          </section>

          <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            <div className="xl:col-span-8">
              <TopDishesSection dishes={topDishes} />
            </div>
            <div className="xl:col-span-4">
              <CategoryPieChart dishes={topDishes} />
            </div>
          </section>
        </>
      )}
    </div>
  )
}
