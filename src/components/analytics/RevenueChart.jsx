import { useMemo, useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../ui'
import { formatCurrency } from '../../lib/format'

function formatCompactUZS(value) {
  const num = Number(value) || 0
  if (num >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(1)} mlrd`
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(num >= 100_000_000 ? 0 : 1)} mln`
  if (num >= 1_000) return `${Math.round(num / 1_000)} ming`
  return String(Math.round(num))
}

function RevenueTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const row = payload[0].payload
  return (
    <div className="rounded-xl border border-slate-100 bg-white px-3.5 py-2.5 text-xs shadow-lg dark:border-slate-700 dark:bg-slate-900">
      <p className="mb-1 font-bold text-[#464255] dark:text-slate-100">{row.fullLabel || row.label}</p>
      <p className="font-semibold text-[#00B074]">{formatCurrency(row.revenue)}</p>
      <p className="mt-0.5 text-[#A3A3A3] dark:text-slate-400">
        {new Intl.NumberFormat('uz-UZ').format(row.orders)} ta buyurtma
      </p>
    </div>
  )
}

export default function RevenueChart({ series = [], periodLabel }) {
  const [showAverage, setShowAverage] = useState(true)

  const { average, peak } = useMemo(() => {
    if (!series.length) return { average: 0, peak: null }
    const total = series.reduce((sum, item) => sum + (Number(item.revenue) || 0), 0)
    const best = series.reduce((max, item) => (item.revenue > max.revenue ? item : max), series[0])
    return { average: total / series.length, peak: best }
  }, [series])

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Tushum dinamikasi</CardTitle>
          <CardDescription>
            {periodLabel}
            {peak ? ` · Eng yuqori: ${peak.fullLabel || peak.label} (${formatCompactUZS(peak.revenue)} so'm)` : ''}
          </CardDescription>
        </div>
        <Button
          size="sm"
          variant={showAverage ? 'secondary' : 'outline'}
          onClick={() => setShowAverage((prev) => !prev)}
        >
          O'rtacha chiziq
        </Button>
      </CardHeader>

      <CardContent>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="sedapRevenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00B074" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#00B074" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="4 4" stroke="rgba(148, 163, 184, 0.25)" vertical={false} />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#94a3b8', fontSize: 12 }}
                dy={8}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#94a3b8', fontSize: 12 }}
                tickFormatter={formatCompactUZS}
                width={62}
              />
              <Tooltip content={<RevenueTooltip />} />
              {showAverage && average > 0 && (
                <ReferenceLine
                  y={average}
                  stroke="#F7C604"
                  strokeDasharray="5 5"
                  strokeWidth={1.8}
                />
              )}
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#00B074"
                strokeWidth={2.8}
                fillOpacity={1}
                fill="url(#sedapRevenueGradient)"
                activeDot={{ r: 6, stroke: '#ffffff', strokeWidth: 2, fill: '#00B074' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
