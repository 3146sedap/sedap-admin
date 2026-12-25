import { useMemo, useState } from 'react'
import { Flame, Heart, Star, TrendingDown, TrendingUp } from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Table,
} from '../ui'
import { formatCurrency } from '../../lib/format'

const DISH_TABS = [
  { key: 'all', label: 'Barchasi' },
  { key: 'best', label: "Ko'p sotilgan" },
  { key: 'trending', label: 'Trenddagi', icon: Flame },
  { key: 'favorite', label: 'Sevimli', icon: Heart },
]

const SORT_OPTIONS = [
  { key: 'orders', label: 'Buyurtmalar' },
  { key: 'revenue', label: 'Tushum' },
  { key: 'rating', label: 'Reyting' },
]

export default function TopDishesSection({ dishes = [] }) {
  const [activeTab, setActiveTab] = useState('best')
  const [category, setCategory] = useState('Hammasi')
  const [sortBy, setSortBy] = useState('orders')
  const [showAll, setShowAll] = useState(false)

  const categories = useMemo(() => {
    const unique = new Set(dishes.map((d) => d.category).filter(Boolean))
    return ['Hammasi', ...Array.from(unique)]
  }, [dishes])

  const filteredDishes = useMemo(() => {
    let list = [...dishes]

    if (activeTab === 'trending') {
      list = list.filter((d) => d.isTrending || d.growth >= 15)
    } else if (activeTab === 'favorite') {
      list = list.filter((d) => d.isFavorite || d.rating >= 4.8)
    }

    if (category !== 'Hammasi') {
      list = list.filter((d) => d.category === category)
    }

    list.sort((a, b) => (Number(b[sortBy]) || 0) - (Number(a[sortBy]) || 0))

    return list
  }, [dishes, activeTab, category, sortBy])

  const displayedDishes = useMemo(
    () => (showAll ? filteredDishes : filteredDishes.slice(0, 5)),
    [filteredDishes, showAll]
  )

  const maxOrders = useMemo(
    () => Math.max(...displayedDishes.map((d) => Number(d.orders) || 0), 1),
    [displayedDishes]
  )

  const columns = [
    {
      key: 'rank',
      title: '#',
      className: 'w-12',
      render: (_, idx) => {
        const badgeClass =
          idx === 0
            ? 'bg-[#F7C604]/20 text-[#9c7b00] dark:text-[#F7C604]'
            : idx === 1
              ? 'bg-slate-200 text-[#464255] dark:bg-slate-700 dark:text-slate-200'
              : idx === 2
                ? 'bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300'
                : 'bg-[#F3F2F7] text-[#A3A3A3] dark:bg-slate-700/60 dark:text-slate-400'
        return (
          <span className={`inline-flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold ${badgeClass}`}>
            {idx + 1}
          </span>
        )
      },
    },
    {
      key: 'name',
      title: 'Taom',
      render: (row) => {
        const widthPct = Math.max(8, Math.round(((Number(row.orders) || 0) / maxOrders) * 100))
        return (
          <div className="min-w-[180px] space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-[#464255] dark:text-slate-100">
                {row.name}
              </span>
              {row.isTrending && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-orange-100 px-1.5 py-0.5 text-[10px] font-bold text-orange-600 dark:bg-orange-500/20 dark:text-orange-300">
                  <Flame className="h-2.5 w-2.5" />
                  Trend
                </span>
              )}
              {row.isFavorite && (
                <Heart className="h-3.5 w-3.5 fill-[#FF5B5B] text-[#FF5B5B]" />
              )}
            </div>
            <p className="text-xs text-[#A3A3A3] dark:text-slate-400">{row.category}</p>
            <div className="h-1.5 w-36 overflow-hidden rounded-full bg-[#F3F2F7] dark:bg-slate-700">
              <div
                className="h-full rounded-full bg-[#00B074] transition-all"
                style={{ width: `${widthPct}%` }}
              />
            </div>
          </div>
        )
      },
    },
    {
      key: 'orders',
      title: 'Buyurtmalar',
      align: 'right',
      render: (row) => (
        <span className="font-semibold tabular-nums">
          {new Intl.NumberFormat('uz-UZ').format(row.orders)}
        </span>
      ),
    },
    {
      key: 'revenue',
      title: 'Tushum',
      align: 'right',
      render: (row) => (
        <span className="whitespace-nowrap font-semibold tabular-nums">
          {formatCurrency(row.revenue)}
        </span>
      ),
    },
    {
      key: 'rating',
      title: 'Reyting',
      align: 'right',
      render: (row) => (
        <span className="inline-flex items-center gap-1 font-semibold tabular-nums">
          <Star className="h-3.5 w-3.5 fill-[#F7C604] text-[#F7C604]" />
          {Number(row.rating).toFixed(1)}
        </span>
      ),
    },
    {
      key: 'growth',
      title: "O'sish",
      align: 'right',
      render: (row) => {
        const positive = Number(row.growth) >= 0
        return (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums ${
              positive
                ? 'bg-[#00B074]/12 text-[#00B074]'
                : 'bg-[#FF5B5B]/12 text-[#FF5B5B]'
            }`}
          >
            {positive ? (
              <TrendingUp className="h-3 w-3" />
            ) : (
              <TrendingDown className="h-3 w-3" />
            )}
            {positive ? '+' : ''}
            {Number(row.growth).toFixed(1)}%
          </span>
        )
      },
    },
  ]

  return (
    <Card className="h-full">
      <CardHeader>
        <div>
          <CardTitle>
            {showAll ? "Sevimli va ko'p sotilgan taomlar" : "Eng ko'p sotilgan 5 ta taom"}
          </CardTitle>
          <CardDescription>
            Ko'p sotilgan, trenddagi va mijozlar yoqtirgan taomlar reytingi
          </CardDescription>
        </div>

        <div className="inline-flex rounded-xl bg-[#F3F2F7] p-1 dark:bg-slate-900/70">
          {SORT_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setSortBy(opt.key)}
              className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                sortBy === opt.key
                  ? 'bg-white text-[#464255] shadow-sm dark:bg-slate-700 dark:text-slate-100'
                  : 'text-[#A3A3A3] hover:text-[#464255] dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent>
        <div className="mb-3 flex flex-wrap gap-2">
          {DISH_TABS.map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.key
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setActiveTab(tab.key)
                  if (tab.key === 'best') setSortBy('orders')
                }}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#00B074] text-white shadow-sm shadow-[#00B074]/20'
                    : 'bg-[#F3F2F7] text-[#464255] hover:bg-slate-200/80 dark:bg-slate-700/60 dark:text-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {Icon && <Icon className="h-3.5 w-3.5" />}
                {tab.label}
              </button>
            )
          })}
        </div>

        <div className="mb-4 flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`cursor-pointer rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                category === cat
                  ? 'border-[#464255] bg-[#464255] text-white dark:border-slate-200 dark:bg-slate-200 dark:text-slate-900'
                  : 'border-slate-200 text-[#A3A3A3] hover:border-slate-300 hover:text-[#464255] dark:border-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <Table
          columns={columns}
          data={displayedDishes}
          rowKey="id"
          emptyTitle="Taomlar topilmadi"
          emptyMessage="Tanlangan filtr bo'yicha hech qanday taom chiqmadi."
        />

        {filteredDishes.length > 5 && (
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="cursor-pointer rounded-xl border border-slate-200 px-4 py-1.5 text-xs font-semibold text-[#464255] transition-colors hover:bg-[#F3F2F7] dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {showAll ? 'Faqat Top 5' : `Barchasini ko'rish (${filteredDishes.length})`}
            </button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
