import { useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Button, Card, CardDescription, CardHeader, CardTitle } from '../ui'
import { useTheme } from '../../context/ThemeContext'

export default function CustomerChart({ data = {} }) {
  const [period, setPeriod] = useState('weekly')
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const gridColor = isDark ? '#334155' : '#EEF2F6'
  const tickColor = isDark ? '#94A3B8' : '#A3A3A3'

  const rows = Array.isArray(data[period]) ? data[period] : []
  if (!rows.length) return null

  const totalNew = rows.reduce((sum, r) => sum + (Number(r.newCustomers) || 0), 0)
  const totalReturning = rows.reduce(
    (sum, r) => sum + (Number(r.returningCustomers) || 0),
    0
  )

  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <div>
          <CardTitle>Mijozlar grafigi</CardTitle>
          <CardDescription>
            Yangi: {totalNew} · Qaytgan: {totalReturning}
          </CardDescription>
        </div>

        <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-700/60">
          <Button
            size="sm"
            variant={period === 'weekly' ? 'primary' : 'ghost'}
            onClick={() => setPeriod('weekly')}
          >
            Haftalik
          </Button>
          <Button
            size="sm"
            variant={period === 'monthly' ? 'primary' : 'ghost'}
            onClick={() => setPeriod('monthly')}
          >
            Oylik
          </Button>
        </div>
      </CardHeader>

      <div className="h-72 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <BarChart data={rows} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
            <XAxis
              dataKey="label"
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
              cursor={{ fill: isDark ? 'rgba(148,163,184,0.1)' : 'rgba(0,176,116,0.06)' }}
              contentStyle={{
                borderRadius: '12px',
                border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
                backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                color: isDark ? '#F1F5F9' : '#464255',
                fontSize: '13px',
              }}
              formatter={(value, name) => [
                `${value} nafar`,
                name === 'newCustomers' ? 'Yangi mijozlar' : 'Qaytgan mijozlar',
              ]}
            />
            <Legend
              iconType="circle"
              wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
              formatter={(value) => (
                <span style={{ color: isDark ? '#CBD5E1' : '#464255' }}>
                  {value === 'newCustomers' ? 'Yangi mijozlar' : 'Qaytgan mijozlar'}
                </span>
              )}
            />
            <Bar
              dataKey="newCustomers"
              fill="#F7C604"
              radius={[6, 6, 0, 0]}
              maxBarSize={24}
            />
            <Bar
              dataKey="returningCustomers"
              fill="#00B074"
              radius={[6, 6, 0, 0]}
              maxBarSize={24}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
