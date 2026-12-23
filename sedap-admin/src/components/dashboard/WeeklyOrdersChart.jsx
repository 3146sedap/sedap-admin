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
import { Card, CardDescription, CardHeader, CardTitle } from '../ui'
import { useTheme } from '../../context/ThemeContext'

export default function WeeklyOrdersChart({ data = [] }) {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const gridColor = isDark ? '#334155' : '#EEF2F6'
  const tickColor = isDark ? '#94A3B8' : '#A3A3A3'

  if (!data.length) return null

  const totalOrders = data.reduce((sum, item) => sum + (Number(item.orders) || 0), 0)
  const maxOrders = Math.max(...data.map((item) => Number(item.orders) || 0))
  const avgOrders = Math.round(totalOrders / data.length)

  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <div>
          <CardTitle>Haftalik buyurtmalar</CardTitle>
          <CardDescription>
            Oxirgi 7 kun · o'rtacha {avgOrders} ta/kun
          </CardDescription>
        </div>

        <div className="rounded-xl bg-[#00B074]/12 px-3 py-1.5 text-right">
          <p className="text-[11px] font-medium text-[#00B074]">Jami</p>
          <p className="text-sm font-bold text-[#00B074]">
            {new Intl.NumberFormat('uz-UZ').format(totalOrders)} ta
          </p>
        </div>
      </CardHeader>

      <div className="h-60 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: tickColor, fontSize: 12 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: tickColor, fontSize: 12 }}
            />
            <Tooltip
              wrapperStyle={{ zIndex: 20 }}
              cursor={{ fill: isDark ? 'rgba(148,163,184,0.1)' : 'rgba(0,176,116,0.08)' }}
              contentStyle={{
                borderRadius: '12px',
                border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
                backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                color: isDark ? '#F1F5F9' : '#464255',
                fontSize: '13px',
              }}
              labelFormatter={(_, payload) =>
                payload?.[0]?.payload?.fullDay || ''
              }
              formatter={(value) => [`${value} ta`, 'Buyurtmalar']}
            />
            <Bar dataKey="orders" radius={[8, 8, 0, 0]} maxBarSize={36}>
              {data.map((entry) => {
                const isPeak = maxOrders > 0 && Number(entry.orders) === maxOrders
                return (
                  <Cell
                    key={entry.day}
                    fill={isPeak ? '#00B074' : '#2D9CDB'}
                  />
                )
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
