import { useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Scale, X } from 'lucide-react'
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
} from '../ui'
import { useTheme } from '../../context/ThemeContext'
import { formatCurrency } from '../../lib/format'

const CHART_COLORS = ['#00B074', '#2D9CDB', '#F7C604', '#FF5B5B', '#7C3AED']

const METRICS = [
  {
    key: 'orders',
    label: 'Buyurtmalar',
    color: '#00B074',
    formatValue: (val) => `${Number(val).toLocaleString('uz-UZ')} ta`,
    shortFormat: (val) => (val >= 1000 ? `${(val / 1000).toFixed(1)}k` : String(val)),
  },
  {
    key: 'revenue',
    label: 'Tushum',
    color: '#2D9CDB',
    formatValue: (val) => formatCurrency(val),
    shortFormat: (val) =>
      val >= 1000000
        ? `${(val / 1000000).toFixed(1)}M`
        : val >= 1000
          ? `${Math.round(val / 1000)}k`
          : String(val),
  },
  {
    key: 'price',
    label: 'Narx',
    color: '#F7C604',
    formatValue: (val) => formatCurrency(val),
    shortFormat: (val) => (val >= 1000 ? `${Math.round(val / 1000)}k` : String(val)),
  },
  {
    key: 'rating',
    label: 'Reyting',
    color: '#FF5B5B',
    formatValue: (val) => `${Number(val).toFixed(1)} / 5`,
    shortFormat: (val) => Number(val).toFixed(1),
  },
]

function CustomTooltip({ active, payload, metric }) {
  if (!active || !payload?.length) return null
  const row = payload[0].payload
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs shadow-lg dark:border-slate-700 dark:bg-slate-800">
      <p className="font-bold text-[#464255] dark:text-white">{row.fullName}</p>
      <p className="mt-0.5 text-[#A3A3A3] dark:text-slate-400">{row.category}</p>
      <p className="mt-1.5 text-sm font-bold text-[#00B074]">
        {metric.label}: {metric.formatValue(row[metric.key])}
      </p>
      <div className="mt-1.5 space-y-0.5 border-t border-slate-100 pt-1.5 text-[11px] text-[#464255] dark:border-slate-700 dark:text-slate-300">
        <p>Buyurtma: {row.orders.toLocaleString('uz-UZ')} ta</p>
        <p>Narx: {formatCurrency(row.price)}</p>
        <p>Reyting: {row.rating.toFixed(1)} / 5</p>
      </div>
    </div>
  )
}

export default function FoodComparisonChart({
  foods = [],
  selectedIds = [],
  onRemoveSelected,
  onClearSelected,
}) {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const [metricKey, setMetricKey] = useState('orders')

  const metric = METRICS.find((m) => m.key === metricKey) || METRICS[0]

  const comparedFoods = useMemo(() => {
    if (selectedIds.length > 0) {
      return selectedIds
        .map((id) => foods.find((f) => String(f.id) === String(id)))
        .filter(Boolean)
    }
    return [...foods]
      .sort(
        (a, b) =>
          (b.revenueStats?.totalOrders ?? 0) - (a.revenueStats?.totalOrders ?? 0)
      )
      .slice(0, 5)
  }, [foods, selectedIds])

  const chartData = useMemo(
    () =>
      comparedFoods.map((food) => ({
        id: food.id,
        name:
          food.name.length > 14 ? `${food.name.slice(0, 13).trim()}…` : food.name,
        fullName: food.name,
        category: food.category?.name || 'Kategoriyasiz',
        orders: Number(food.revenueStats?.totalOrders ?? 0),
        revenue: Number(food.revenueStats?.totalRevenue ?? 0),
        price: Number(food.price ?? 0),
        rating: Number(food.revenueStats?.avgRating ?? 0),
      })),
    [comparedFoods]
  )

  const tickColor = isDark ? '#94A3B8' : '#71717A'
  const gridColor = isDark ? '#334155' : '#E2E8F0'

  return (
    <Card>
      <CardHeader>
        <div className="space-y-1">
          <CardTitle className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-[#00B074]" />
            Taqqoslash diagrammasi
          </CardTitle>
          <CardDescription>
            {selectedIds.length > 0
              ? `Tanlangan ${comparedFoods.length} ta taom solishtirilmoqda`
              : 'Eng ko‘p buyurtma qilingan 5 ta taom. O‘zingiz xohlagan taomlarni kartochkadagi tarozi tugmasi orqali tanlang.'}
          </CardDescription>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#F3F2F7] p-1 dark:bg-slate-900/70">
          {METRICS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setMetricKey(item.key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                metricKey === item.key
                  ? 'bg-[#00B074] text-white shadow-sm'
                  : 'text-[#464255] hover:bg-white/70 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </CardHeader>

      {selectedIds.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {comparedFoods.map((food, idx) => (
            <span
              key={food.id}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-[#464255] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
              />
              {food.name}
              <button
                type="button"
                onClick={() => onRemoveSelected?.(food.id)}
                className="rounded-full p-0.5 text-[#A3A3A3] transition hover:bg-slate-100 hover:text-[#FF5B5B] cursor-pointer dark:hover:bg-slate-700"
                aria-label={`${food.name} ni olib tashlash`}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}

          <Button variant="ghost" size="sm" onClick={onClearSelected}>
            Tozalash
          </Button>
        </div>
      )}

      <CardContent>
        {chartData.length === 0 ? (
          <EmptyState
            title="Taqqoslash uchun taomlar yo‘q"
            message="Avval ro‘yxatga taom qo‘shing yoki filtrlarni tozalang."
          />
        ) : (
          <div className="h-72 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 12, left: 0, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: tickColor, fontSize: 12 }}
                  axisLine={{ stroke: gridColor }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={metric.shortFormat}
                  tick={{ fill: tickColor, fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  domain={metricKey === 'rating' ? [0, 5] : [0, 'auto']}
                  width={52}
                />
                <Tooltip
                  cursor={{ fill: isDark ? 'rgba(148,163,184,0.1)' : 'rgba(0,176,116,0.06)' }}
                  content={<CustomTooltip metric={metric} />}
                />
                <Bar dataKey={metricKey} radius={[10, 10, 0, 0]} maxBarSize={56}>
                  {chartData.map((entry, idx) => (
                    <Cell
                      key={entry.id}
                      fill={CHART_COLORS[idx % CHART_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
