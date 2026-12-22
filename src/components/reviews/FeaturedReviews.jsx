import { Card, StatusBadge } from '../ui'
import { formatDate, getInitials } from '../../lib/format'
import StarRating from './StarRating'

const AVATAR_BG = [
  'bg-[#00B074]',
  'bg-[#2D9CDB]',
  'bg-[#F7C604] text-[#464255]',
]

/**
 * Sedap README talabidagi "3 ta tanlangan sharh" bo'limi.
 */
export default function FeaturedReviews({ reviews }) {
  if (!reviews || reviews.length === 0) return null

  return (
    <section className="space-y-3" aria-label="Tanlangan sharhlar">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-[#464255] dark:text-slate-100">
          Tanlangan sharhlar
        </h2>
        <StatusBadge tone="primary" label="Top 3 ta" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {reviews.map((review, index) => {
          const customerName = review.user?.name || 'Mijoz'
          const foodName = review.food?.name || 'Taom'
          const categoryName = review.food?.category?.name || 'Menyu'

          return (
            <Card
              key={review.id}
              className="flex flex-col justify-between gap-4 border-t-4 border-t-[#00B074]"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white ${
                      AVATAR_BG[index % AVATAR_BG.length]
                    }`}
                    aria-hidden="true"
                  >
                    {getInitials(customerName)}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#464255] dark:text-slate-100">
                      {customerName}
                    </h3>
                    <p className="text-xs text-[#A3A3A3] dark:text-slate-400">
                      Buyurtma #{review.orderId} · {formatDate(review.createdAt)}
                    </p>
                  </div>
                </div>

                <StarRating rating={review.rating} size={14} showValue />
              </div>

              <p className="text-sm leading-relaxed text-[#464255] dark:text-slate-200">
                “{review.text}”
              </p>

              <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-700/70">
                <StatusBadge tone="info" label={foodName} />
                <StatusBadge tone="neutral" label={categoryName} />
              </div>
            </Card>
          )
        })}
      </div>
    </section>
  )
}
