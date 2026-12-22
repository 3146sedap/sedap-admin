import { Star } from 'lucide-react'

/**
 * 1 dan 5 gacha yulduzcha reytingini ko'rsatuvchi komponent.
 */
export default function StarRating({ rating, size = 16, showValue = false }) {
  const safeRating = Math.max(0, Math.min(5, Number(rating) || 0))
  const filledCount = Math.round(safeRating)

  return (
    <div
      className="inline-flex items-center gap-1"
      aria-label={`5 dan ${safeRating} yulduz`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const isFilled = star <= filledCount
        return (
          <Star
            key={star}
            size={size}
            className={
              isFilled
                ? 'fill-[#F7C604] text-[#F7C604]'
                : 'fill-slate-200 text-slate-200 dark:fill-slate-700 dark:text-slate-700'
            }
          />
        )
      })}
      {showValue && (
        <span className="ml-1 text-sm font-bold text-[#464255] dark:text-slate-100">
          {safeRating.toFixed(1)}
        </span>
      )}
    </div>
  )
}
