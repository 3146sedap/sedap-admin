import { useMemo, useState } from 'react'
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../ui'

function OrdersTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const row = payload[0].payload
  return (
    <div className="rounded-xl border border-slate-100 bg-white px-3.5 py-2.5 text-xs shadow-lg dark:border-slate-700 dark:bg-slate-900">
      <p className="mb-1.5 font-bold text-[#464255] dark:text-slate-100">{row.fullLabel || row.label}</p>
      <div className="space-y-1">
        <p className="flex items-center gap-2 text-[#464255] dark:text-slate-200">
          <span className="h-2 w-2 rounded-full bg-[#2D9CDB]" />
          Bajarilgan: <strong>{new Intl.NumberFormat('uz-UZ').format(row.orders)}</strong>
        </p>
        {row.canceled !== undefined && (
          <p className="flex items-center gap-2 text-[#464255] dark:text-slate-200">
            <span className="h-2 w-2 rounded-full bg-[#FF5B5B]" />
            Bekor qilingan: <strong>{new Intl.NumberFormat('uz-UZ').format(row.canceled)}</strong>
          </p>
        )}
      </div>
    </div>
  )
}

export default function OrdersChart({ series = [], periodLabel }) {
  const [mode, setMode] = useState('stacked')

  const cancelRate = useMemo(() => {
    const ok = series.reduce((sum, item) => sum + (Number(item.orders) || 0), 0)
    const canceled = series.reduce((sum, item) => sum + (Number(item.canceled) || 0), 0)
    const total = ok + canceled
    return total > 0 ? ((canceled / total) * 100).toFixed(1) : '0.0'
  }, [series])

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Buyurtmalar soni</CardTitle>
          <CardDescription>
            {periodLabel} · Bekor qilingan ulush: {cancelRate}%
          </CardDescription>
        </div>

        <div className="inline-flex rounded-xl bg-[#F3F2F7] p-1 dark:bg-slate-900/70">
          {[
            { key: 'stacked', label: 'Holati' },
            { key: 'completed', label: 'Bajarilgan' },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setMode(tab.key)}
              className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                mode === tab.key
                  ? 'bg-white text-[#464255] shadow-sm dark:bg-slate-700 dark:text-slate-100'
                  : 'text-[#A3A3A3] hover:text-[#464255] dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={series} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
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
                width={44}
              />
              <Tooltip content={<OrdersTooltip />} cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }} />
              <Legend
                iconType="circle"
                wrapperStyle={{ fontSize: 12, paddingTop: 10 }}
              />
              <Bar
                dataKey="orders"
                name="Bajarilgan"
                stackId="orders"
                fill="#2D9CDB"
                radius={mode === 'completed' ? [6, 6, 0, 0] : [0, 0, 0, 0]}
                maxBarSize={42}
              />
              {mode === 'stacked' && (
                <Bar
                  dataKey="canceled"
                  name="Bekor qilingan"
                  stackId="orders"
                  fill="#FF5B5B"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={42}
                />
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
