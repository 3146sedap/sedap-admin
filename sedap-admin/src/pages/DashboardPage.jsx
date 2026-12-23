import { useState } from 'react'
import {
  ArrowRight,
  BarChart3,
  Clock,
  Download,
  Flame,
  MessageSquareText,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  UtensilsCrossed,
  Wallet,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button, Card, EmptyState, ErrorState, LoadingState } from '../components/ui'
import CustomerChart from '../components/dashboard/CustomerChart'
import KpiCards from '../components/dashboard/KpiCards'
import PieCharts from '../components/dashboard/PieCharts'
import RecentOrdersCard from '../components/dashboard/RecentOrdersCard'
import ReviewsCarousel from '../components/dashboard/ReviewsCarousel'
import TopFoodsCard from '../components/dashboard/TopFoodsCard'
import WeeklyOrdersChart from '../components/dashboard/WeeklyOrdersChart'
import YearlyRevenueChart from '../components/dashboard/YearlyRevenueChart'
import { PERMISSIONS } from '../config/permissions'
import { useAuth } from '../context/AuthContext'
import { useApi } from '../hooks/useApi'
import { formatCurrency } from '../lib/format'
import mockDashboard from '../data/mockDashboard.json'

const PERIOD_OPTIONS = [
  { key: 'week', label: 'Hafta' },
  { key: 'month', label: 'Oy' },
  { key: 'year', label: 'Yil' },
]

const QUICK_LINKS = [
  {
    label: 'Buyurtmalar',
    path: '/orders',
    icon: ShoppingBag,
    permission: PERMISSIONS.ORDERS_READ,
  },
  {
    label: 'Taomlar',
    path: '/foods',
    icon: UtensilsCrossed,
    permission: PERMISSIONS.FOODS_WRITE,
  },
  {
    label: 'Sharhlar',
    path: '/reviews',
    icon: MessageSquareText,
    permission: PERMISSIONS.REVIEWS_REPLY,
  },
  {
    label: 'Analitika',
    path: '/analytics',
    icon: BarChart3,
    permission: PERMISSIONS.ANALYTICS_READ,
  },
]

function hasDashboardData(data) {
  if (!data) return false
  return Boolean(
    data.kpiCards?.length ||
      data.kpiByPeriod?.month?.length ||
      data.pieCharts?.length ||
      data.weeklyOrders?.length ||
      data.yearlyRevenue?.length ||
      data.topFoods?.length ||
      data.recentOrders?.length ||
      data.reviews?.length
  )
}

function escapeCsvCell(value) {
  const str = String(value ?? '')
  return `"${str.replaceAll('"', '""')}"`
}

function formatTime(date) {
  if (!date) return ''
  return new Intl.DateTimeFormat('uz-UZ', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

function downloadDashboardCsv(data, period) {
  if (!data) return
  const lines = [
    ["Bo'lim", "Ko'rsatkich", 'Qiymat'].map(escapeCsvCell).join(','),
    ...(data.kpiByPeriod?.[period] || data.kpiCards || []).map((k) =>
      ['KPI', k.label, k.value].map(escapeCsvCell).join(',')
    ),
    ...(data.weeklyOrders || []).map((w) =>
      ['Haftalik buyurtmalar', w.fullDay, w.orders].map(escapeCsvCell).join(',')
    ),
    ...(data.yearlyRevenue || []).map((r) =>
      ['Yillik tushum (2026)', r.month, r.currentYear].map(escapeCsvCell).join(',')
    ),
    ...(data.topFoods || []).map((f) =>
      ["Ko'p sotilgan taom", f.name, f.revenue].map(escapeCsvCell).join(',')
    ),
  ]

  // UTF-8 BOM — Excel'da o'zbekcha matn to'g'ri ochilishi uchun
  const blob = new Blob([`\uFEFF${lines.join('\n')}`], {
    type: 'text/csv;charset=utf-8;',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `sedap-dashboard-${period}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

async function fetchDashboard() {
  // Backend /analytics tayyor bo'lguncha vaqtinchalik JSON ishlatamiz
  await new Promise((resolve) => setTimeout(resolve, 250))
  return {
    ...mockDashboard,
    updatedAt: new Date().toISOString(),
  }
}

export default function DashboardPage() {
  const { user, can } = useAuth()
  const navigate = useNavigate()
  const [period, setPeriod] = useState('month')
  const { data, loading, error, refetch } = useApi(fetchDashboard)

  const visibleQuickLinks = QUICK_LINKS.filter((item) => can(item.permission))
  const updatedTime = data?.updatedAt ? formatTime(new Date(data.updatedAt)) : ''
  const activeKpis = data?.kpiByPeriod?.[period] || data?.kpiCards || []

  const ordersCount = activeKpis.find((item) => item.id === 'total-orders')?.value || 0
  const revenueSum = activeKpis.find((item) => item.id === 'total-revenue')?.value || 0
  const avgCheck = ordersCount > 0 ? Math.round(revenueSum / ordersCount) : 0
  const peakDay = (data?.weeklyOrders || []).reduce(
    (best, curr) => ((curr.orders || 0) > (best?.orders || 0) ? curr : best),
    null
  )
  const topFood = data?.topFoods?.[0] || null

  return (
    <div className="space-y-6">
      {/* Yuqori salomlashish paneli */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#00B074] via-[#009E69] to-[#2D9CDB] p-5 text-white shadow-md shadow-[#00B074]/15 sm:p-6">
        <div
          className="pointer-events-none absolute -top-12 -right-12 h-40 w-40 rounded-full bg-white/10"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-16 right-28 h-36 w-36 rounded-full bg-white/10"
          aria-hidden="true"
        />

        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/18 px-3 py-1 text-xs font-semibold backdrop-blur-xs">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Sedap Admin Panel</span>
            </div>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Xush kelibsiz, {user?.name || 'Admin'}!
            </h1>
            <p className="mt-1 text-sm text-white/85">
              Restoran buyurtmalari, tushum va mijozlar faolligi bir joyda.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {updatedTime && (
              <div className="inline-flex items-center gap-1.5 rounded-xl bg-white/18 px-3 py-2 text-xs font-semibold text-white backdrop-blur-xs">
                <Clock className="h-3.5 w-3.5" />
                <span>Yangilandi: {updatedTime}</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => downloadDashboardCsv(data, period)}
              disabled={!data || loading}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-white/18 px-3.5 text-xs font-semibold text-white backdrop-blur-xs transition hover:bg-white/28 disabled:opacity-50 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>CSV eksport</span>
            </button>

            <button
              type="button"
              onClick={() => refetch()}
              disabled={loading}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-white px-3.5 text-xs font-bold text-[#00B074] shadow-xs transition hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Yangilash</span>
            </button>
          </div>
        </div>
      </div>

      {/* Davr filtri va tezkor o'tishlar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 rounded-xl bg-white p-1 shadow-xs dark:bg-slate-800">
          {PERIOD_OPTIONS.map((option) => (
            <Button
              key={option.key}
              size="sm"
              variant={period === option.key ? 'primary' : 'ghost'}
              onClick={() => setPeriod(option.key)}
            >
              {option.label}
            </Button>
          ))}
        </div>

        {visibleQuickLinks.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {visibleQuickLinks.map((link) => {
              const Icon = link.icon
              return (
                <button
                  key={link.path}
                  type="button"
                  onClick={() => navigate(link.path)}
                  className="group inline-flex items-center gap-2 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-[#464255] shadow-xs transition hover:-translate-y-0.5 hover:bg-[#00B074] hover:text-white cursor-pointer dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-[#00B074]"
                >
                  <Icon className="h-3.5 w-3.5 text-[#00B074] transition group-hover:text-white" />
                  <span>{link.label}</span>
                  <ArrowRight className="h-3 w-3 opacity-60 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
                </button>
              )
            })}
          </div>
        )}
      </div>

      {loading && !data && (
        <Card>
          <LoadingState message="Statistika yuklanmoqda..." />
        </Card>
      )}

      {!loading && error && !data && (
        <Card>
          <ErrorState message={error} onRetry={() => refetch()} />
        </Card>
      )}

      {error && data && (
        <Card className="border border-[#FF5B5B]/30 bg-[#FF5B5B]/5 p-4">
          <ErrorState message={error} onRetry={() => refetch()} />
        </Card>
      )}

      {!loading && !error && !hasDashboardData(data) && (
        <Card>
          <EmptyState
            title="Statistika topilmadi"
            message="Hozircha ko'rsatish uchun dashboard ma'lumotlari mavjud emas."
            action={
              <Button variant="primary" size="sm" onClick={() => refetch()}>
                Qayta yuklash
              </Button>
            }
          />
        </Card>
      )}

      {data && hasDashboardData(data) && (
        <div className="space-y-6">
          <KpiCards items={activeKpis} />

          {/* Qisqa xulosa (Insightlar) */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Card className="flex items-center gap-3.5 p-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#00B074]/12 text-[#00B074]">
                <Wallet className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#A3A3A3] dark:text-slate-400">
                  O'rtacha chek
                </p>
                <p className="truncate text-base font-bold tabular-nums text-[#464255] dark:text-slate-100">
                  {formatCurrency(avgCheck)}
                </p>
              </div>
            </Card>

            {peakDay && Number(peakDay.orders) > 0 && (
              <Card className="flex items-center gap-3.5 p-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#2D9CDB]/12 text-[#2D9CDB]">
                  <ShoppingBag className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#A3A3A3] dark:text-slate-400">
                    Eng gavjum kun
                  </p>
                  <p className="truncate text-base font-bold text-[#464255] dark:text-slate-100">
                    {peakDay.fullDay} · {peakDay.orders} ta
                  </p>
                </div>
              </Card>
            )}

            {topFood && (
              <Card className="flex items-center gap-3.5 p-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F7C604]/18 text-[#C99A00] dark:text-[#F7C604]">
                  <Flame className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#A3A3A3] dark:text-slate-400">
                    Eng mashhur taom
                  </p>
                  <p className="truncate text-base font-bold text-[#464255] dark:text-slate-100">
                    {topFood.name} ({topFood.orders} ta)
                  </p>
                </div>
              </Card>
            )}
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <div className="xl:col-span-7">
              <PieCharts items={data.pieCharts} />
            </div>
            <div className="xl:col-span-5">
              <WeeklyOrdersChart data={data.weeklyOrders} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <div className="xl:col-span-7">
              <YearlyRevenueChart data={data.yearlyRevenue} />
            </div>
            <div className="xl:col-span-5">
              <CustomerChart data={data.customerChart} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <div className="xl:col-span-5">
              <TopFoodsCard items={data.topFoods} />
            </div>
            <div className="xl:col-span-7">
              <RecentOrdersCard items={data.recentOrders} />
            </div>
          </div>

          <ReviewsCarousel items={data.reviews} />
        </div>
      )}
    </div>
  )
}
