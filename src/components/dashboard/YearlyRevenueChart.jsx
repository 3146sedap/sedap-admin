import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { TrendingDown, TrendingUp } from 'lucide-react'
import { Card, CardDescription, CardHeader, CardTitle } from '../ui'
import { useTheme } from '../../context/ThemeContext'
import { formatCurrency } from '../../lib/format'

function formatMillions(value) {
  const num = Number(value) || 0
  if (num >= 1_000_000) return `${Math.round(num / 1_000_000)} mln`
  if (num >= 1_000) return `${Math.round(num / 1_000)}k`
  return String(num)
}

export default function YearlyRevenueChart({ data = [] }) {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const gridColor = isDark ? '#334155' : '#EEF2F6'
  const tickColor = isDark ? '#94A3B8' : '#A3A3A3'

  if (!data.length) return null

  const currentTotal = data.reduce(
    (sum, item) => sum + (Number(item.currentYear) || 0),
    0
  )
  const previousTotal = data.reduce(
    (sum, item) => sum + (Number(item.previousYear) || 0),
    0
  )
  const growthPercent =
    previousTotal > 0
      ? (((currentTotal - previousTotal) / previousTotal) * 100).toFixed(1)
      : '0'

  const isGrowthPositive = Number(growthPercent) >= 0
  const GrowthIcon = isGrowthPositive ? TrendingUp : TrendingDown

  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <div>
          <CardTitle>Yillik tushum</CardTitle>
          <CardDescription>
            2026-yil jami: {formatCurrency(currentTotal)}
          </CardDescription>
        </div>

        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
            isGrowthPositive
              ? 'bg-[#00B074]/12 text-[#00B074]'
              : 'bg-[#FF5B5B]/12 text-[#FF5B5B]'
          }`}
        >
          <GrowthIcon className="h-3.5 w-3.5" />
          {isGrowthPositive ? '+' : ''}
          {growthPercent}%
        </span>
      </CardHeader>

      <div className="h-72 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="sedapCurrentYear" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00B074" stopOpacity={0.28} />
                <stop offset="95%" stopColor="#00B074" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="sedapPreviousYear" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2D9CDB" stopOpacity={0.22} />
                <stop offset="95%" stopColor="#2D9CDB" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: tickColor, fontSize: 12 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tickFormatter={formatMillions}
              tick={{ fill: tickColor, fontSize: 12 }}
              width={56}
            />
            <Tooltip
              wrapperStyle={{ zIndex: 20 }}
              contentStyle={{
                borderRadius: '12px',
                border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
                backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                color: isDark ? '#F1F5F9' : '#464255',
                fontSize: '13px',
              }}
              formatter={(value, name) => [
                formatCurrency(value),
                name === 'currentYear' ? '2026-yil' : '2025-yil',
              ]}
            />
            <Legend
              iconType="circle"
              wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
              formatter={(value) => (
                <span style={{ color: isDark ? '#CBD5E1' : '#464255' }}>
                  {value === 'currentYear' ? '2026-yil' : '2025-yil'}
                </span>
              )}
            />
            <Area
              type="monotone"
              dataKey="currentYear"
              stroke="#00B074"
              strokeWidth={2.5}
              activeDot={{ r: 5 }}
              fill="url(#sedapCurrentYear)"
            />
            <Area
              type="monotone"
              dataKey="previousYear"
              stroke="#2D9CDB"
              strokeWidth={2.5}
              activeDot={{ r: 5 }}
              fill="url(#sedapPreviousYear)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
