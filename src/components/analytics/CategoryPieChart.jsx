import { useMemo } from 'react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../ui'
import { formatCurrency } from '../../lib/format'

const COLORS = ['#00B074', '#2D9CDB', '#F7C604', '#FF5B5B', '#8B5CF6']

function CategoryTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const item = payload[0].payload
  return (
    <div className="rounded-xl border border-slate-100 bg-white px-3.5 py-2.5 text-xs shadow-lg dark:border-slate-700 dark:bg-slate-900">
      <p className="font-bold text-[#464255] dark:text-slate-100">{item.name}</p>
      <p className="mt-1 font-semibold text-[#00B074]">{formatCurrency(item.revenue)}</p>
      <p className="text-[#A3A3A3] dark:text-slate-400">
        {item.share.toFixed(1)}% · {new Intl.NumberFormat('uz-UZ').format(item.orders)} ta buyurtma
      </p>
    </div>
  )
}

export default function CategoryPieChart({ dishes = [] }) {
  const categories = useMemo(() => {
    const map = new Map()
    for (const dish of dishes) {
      const key = dish.category || 'Boshqa'
      const current = map.get(key) || { name: key, orders: 0, revenue: 0 }
      current.orders += Number(dish.orders) || 0
      current.revenue += Number(dish.revenue) || 0
      map.set(key, current)
    }
    const list = Array.from(map.values()).sort((a, b) => b.revenue - a.revenue)
    const total = list.reduce((sum, item) => sum + item.revenue, 0)
    return list.map((item, idx) => ({
      ...item,
      share: total > 0 ? (item.revenue / total) * 100 : 0,
      color: COLORS[idx % COLORS.length],
    }))
  }, [dishes])

  return (
    <Card className="h-full">
      <CardHeader>
        <div>
          <CardTitle>Kategoriya ulushi</CardTitle>
          <CardDescription>Tushum kesimida taqsimot</CardDescription>
        </div>
      </CardHeader>

      <CardContent>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={categories}
                dataKey="revenue"
                nameKey="name"
                innerRadius={56}
                outerRadius={86}
                paddingAngle={3}
                stroke="none"
              >
                {categories.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CategoryTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <ul className="mt-4 space-y-2.5">
          {categories.map((item) => (
            <li
              key={item.name}
              className="flex items-center justify-between gap-3 rounded-xl px-2.5 py-2 transition-colors hover:bg-[#F3F2F7]/70 dark:hover:bg-slate-700/40"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#464255] dark:text-slate-100">
                    {item.name}
                  </p>
                  <p className="text-xs text-[#A3A3A3] dark:text-slate-400">
                    {new Intl.NumberFormat('uz-UZ').format(item.orders)} ta buyurtma
                  </p>
                </div>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-sm font-bold text-[#464255] dark:text-slate-100">
                  {Math.round(item.share)}%
                </p>
                <p className="text-xs text-[#A3A3A3] dark:text-slate-400">
                  {new Intl.NumberFormat('uz-UZ').format(Math.round(item.revenue / 1_000_000))} mln
                </p>
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
