import {
  Check,
  Clock,
  Copy,
  Eye,
  Pencil,
  Scale,
  ShoppingBag,
  Star,
  UtensilsCrossed,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Card, StatusBadge } from '../ui'
import { formatCurrency } from '../../lib/format'

export default function FoodCard({
  food,
  isSelectedForCompare = false,
  onToggleCompare,
  onDuplicate,
  onToggleAvailability,
  duplicating = false,
  toggling = false,
}) {
  const [imgFailed, setImgFailed] = useState(false)

  const orders = food.revenueStats?.totalOrders ?? 0
  const rating = Number(food.revenueStats?.avgRating ?? 0)
  const categoryName = food.category?.name || 'Kategoriyasiz'

  return (
    <Card className="group relative mt-12 flex flex-col pt-20 transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_12px_30px_rgba(0,0,0,0.08)] dark:hover:shadow-none dark:hover:ring-[#00B074]/50">
      {/* Dumaloq rasm */}
      <div className="absolute -top-12 left-1/2 -translate-x-1/2">
        <div className="relative h-28 w-28 overflow-hidden rounded-full border-4 border-white bg-[#F3F2F7] shadow-[0_10px_24px_rgba(0,0,0,0.12)] ring-1 ring-slate-100 transition-transform duration-300 group-hover:scale-105 dark:border-slate-800 dark:bg-slate-700 dark:ring-slate-600">
          {food.imageUrl && !imgFailed ? (
            <img
              src={food.imageUrl}
              alt={food.name}
              onError={() => setImgFailed(true)}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[#00B074]">
              <UtensilsCrossed className="h-9 w-9 opacity-70" />
            </div>
          )}
        </div>

        {/* Taqqoslash tugmasi */}
        <button
          type="button"
          onClick={() => onToggleCompare?.(food.id)}
          title={
            isSelectedForCompare
              ? 'Taqqoslashdan olib tashlash'
              : 'Taqqoslashga qo‘shish'
          }
          aria-pressed={isSelectedForCompare}
          className={`absolute -right-1 bottom-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white shadow-sm transition-colors cursor-pointer dark:border-slate-800 ${
            isSelectedForCompare
              ? 'bg-[#00B074] text-white'
              : 'bg-white text-[#464255] hover:bg-[#00B074]/10 hover:text-[#00B074] dark:bg-slate-700 dark:text-slate-200'
          }`}
        >
          {isSelectedForCompare ? (
            <Check className="h-4 w-4" />
          ) : (
            <Scale className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {/* Asosiy ma'lumotlar */}
      <div className="flex flex-1 flex-col items-center text-center">
        <div className="mb-2 flex flex-wrap items-center justify-center gap-1.5">
          <StatusBadge tone="info" label={categoryName} />
          <StatusBadge
            tone={food.isAvailable ? 'success' : 'danger'}
            label={food.isAvailable ? 'Mavjud' : 'Tugagan'}
          />
        </div>

        <Link
          to={`/foods/${encodeURIComponent(food.id)}`}
          className="line-clamp-1 text-base font-bold text-[#464255] transition-colors hover:text-[#00B074] dark:text-slate-100 dark:hover:text-[#00B074]"
        >
          {food.name}
        </Link>

        {food.description && (
          <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-xs text-[#A3A3A3] dark:text-slate-400">
            {food.description}
          </p>
        )}

        <p className="mt-3 text-lg font-extrabold text-[#00B074]">
          {formatCurrency(food.price)}
        </p>

        {/* Statistika */}
        <div className="mt-3 grid w-full grid-cols-3 divide-x divide-slate-100 rounded-xl bg-[#F3F2F7]/70 py-2.5 text-xs dark:divide-slate-700 dark:bg-slate-900/60">
          <div className="flex flex-col items-center gap-0.5 px-1">
            <span className="flex items-center gap-1 font-bold text-[#464255] dark:text-slate-100">
              <Star className="h-3.5 w-3.5 fill-[#F7C604] text-[#F7C604]" />
              {rating > 0 ? rating.toFixed(1) : '—'}
            </span>
            <span className="text-[11px] text-[#A3A3A3]">Reyting</span>
          </div>

          <div className="flex flex-col items-center gap-0.5 px-1">
            <span className="flex items-center gap-1 font-bold text-[#464255] dark:text-slate-100">
              <ShoppingBag className="h-3.5 w-3.5 text-[#2D9CDB]" />
              {orders}
            </span>
            <span className="text-[11px] text-[#A3A3A3]">Buyurtma</span>
          </div>

          <div className="flex flex-col items-center gap-0.5 px-1">
            <span className="flex items-center gap-1 font-bold text-[#464255] dark:text-slate-100">
              <Clock className="h-3.5 w-3.5 text-[#00B074]" />
              {food.cookMinutes || 15}d
            </span>
            <span className="text-[11px] text-[#A3A3A3]">Vaqt</span>
          </div>
        </div>
      </div>

      {/* Mavjudlik tugmasi */}
      <button
        type="button"
        disabled={toggling}
        onClick={() => onToggleAvailability?.(food)}
        className={`mt-3 w-full rounded-xl border py-1.5 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 ${
          food.isAvailable
            ? 'border-slate-200 text-[#464255] hover:border-[#FF5B5B]/40 hover:bg-[#FF5B5B]/5 hover:text-[#FF5B5B] dark:border-slate-700 dark:text-slate-300'
            : 'border-[#00B074]/30 bg-[#00B074]/5 text-[#00B074] hover:bg-[#00B074]/10'
        }`}
      >
        {toggling
          ? 'Yangilanmoqda...'
          : food.isAvailable
            ? 'Tugagan deb belgilash'
            : 'Mavjud deb belgilash'}
      </button>

      {/* Asosiy amallar: Ko'rish, Tahrirlash, Nusxalash */}
      <div className="mt-3 grid grid-cols-3 gap-2">
        <Link to={`/foods/${encodeURIComponent(food.id)}`} className="block">
          <Button
            variant="secondary"
            size="sm"
            className="w-full px-2"
            title="Batafsil ko‘rish"
          >
            <Eye className="h-3.5 w-3.5" />
            <span className="truncate">Ko‘rish</span>
          </Button>
        </Link>

        <Link
          to={`/foods/${encodeURIComponent(food.id)}/edit`}
          className="block"
        >
          <Button
            variant="outline"
            size="sm"
            className="w-full px-2"
            title="Tahrirlash"
          >
            <Pencil className="h-3.5 w-3.5" />
            <span className="truncate">Tahrir</span>
          </Button>
        </Link>

        <Button
          variant="outline"
          size="sm"
          loading={duplicating}
          onClick={() => onDuplicate?.(food)}
          className="w-full px-2 hover:border-[#2D9CDB] hover:text-[#2D9CDB]"
          title="Taomni nusxalash"
        >
          {!duplicating && <Copy className="h-3.5 w-3.5" />}
          <span className="truncate">Nusxa</span>
        </Button>
      </div>
    </Card>
  )
}
