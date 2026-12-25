import { ArrowRight, Flame, Star } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PERMISSIONS } from '../../config/permissions'
import { useAuth } from '../../context/AuthContext'
import { formatCurrency } from '../../lib/format'
import { Button, Card, CardDescription, CardHeader, CardTitle } from '../ui'

const RANK_COLORS = [
  'bg-[#F7C604]/22 text-[#9A7400] dark:text-[#F7C604]',
  'bg-slate-200 text-[#464255] dark:bg-slate-700 dark:text-slate-200',
  'bg-[#FF5B5B]/14 text-[#FF5B5B]',
]

export default function TopFoodsCard({ items = [] }) {
  const navigate = useNavigate()
  const { can } = useAuth()

  if (!items.length) return null

  const maxOrders = Math.max(...items.map((item) => Number(item.orders) || 0), 1)
  const canOpenFoods = can(PERMISSIONS.FOODS_WRITE)

  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#00B074]/12 text-[#00B074]">
            <Flame className="h-4.5 w-4.5" />
          </div>
          <div>
            <CardTitle>Ko'p sotilgan taomlar</CardTitle>
            <CardDescription>Eng mashhur 5 ta taom</CardDescription>
          </div>
        </div>

        {canOpenFoods && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/foods')}
          >
            Hammasi
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        )}
      </CardHeader>

      <div className="flex-1 space-y-4">
        {items.map((food, idx) => {
          const percent = Math.round(((Number(food.orders) || 0) / maxOrders) * 100)
          const rankClass =
            RANK_COLORS[idx] ||
            'bg-slate-100 text-[#A3A3A3] dark:bg-slate-700/60 dark:text-slate-400'

          return (
            <div key={food.id} className="space-y-1.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${rankClass}`}
                  >
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#464255] dark:text-slate-100">
                      {food.name}
                    </p>
                    <p className="flex items-center gap-2 text-xs text-[#A3A3A3] dark:text-slate-400">
                      <span>{food.category}</span>
                      <span className="inline-flex items-center gap-0.5 font-semibold text-[#9A7400] dark:text-[#F7C604]">
                        <Star className="h-3 w-3 fill-[#F7C604] text-[#F7C604]" />
                        {Number.isFinite(Number(food.rating))
                          ? Number(food.rating).toFixed(1)
                          : '—'}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right tabular-nums">
                  <p className="text-sm font-bold text-[#464255] dark:text-slate-100">
                    {formatCurrency(food.revenue)}
                  </p>
                  <p className="text-xs font-medium text-[#A3A3A3] dark:text-slate-400">
                    {food.orders} ta buyurtma
                  </p>
                </div>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700/70">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#00B074] to-[#2D9CDB] transition-all duration-300"
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
