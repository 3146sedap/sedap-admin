import { useState } from 'react'
import { ChevronLeft, ChevronRight, Star } from 'lucide-react'
import { Button, Card, CardDescription, CardHeader, CardTitle, EmptyState } from '../ui'
import { formatDate, getInitials } from '../../lib/format'

const FILTERS = [
  { key: 'all', label: 'Hammasi' },
  { key: '5', label: '5 ★' },
  { key: '4', label: '4 ★' },
]

export default function ReviewsCarousel({ items = [] }) {
  const [startIndex, setStartIndex] = useState(0)
  const [ratingFilter, setRatingFilter] = useState('all')

  if (!items.length) return null

  const filteredItems =
    ratingFilter === 'all'
      ? items
      : items.filter((item) => Math.round(Number(item.rating) || 0) === Number(ratingFilter))

  const totalAll = items.length
  const averageRating = (
    items.reduce((sum, item) => sum + (Number(item.rating) || 0), 0) / totalAll
  ).toFixed(1)

  const total = filteredItems.length
  const safeStartIndex = total > 0 ? startIndex % total : 0
  const visibleCount = Math.min(3, total)

  const handleFilterChange = (nextKey) => {
    setRatingFilter(nextKey)
    setStartIndex(0)
  }

  const handlePrev = () => {
    if (total <= 1) return
    setStartIndex((prev) => (prev - 1 + total) % total)
  }

  const handleNext = () => {
    if (total <= 1) return
    setStartIndex((prev) => (prev + 1) % total)
  }

  const visibleItems = Array.from({ length: visibleCount }, (_, offset) => {
    return filteredItems[(safeStartIndex + offset) % total]
  })

  return (
    <section aria-label="Mijozlar sharhlari" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold text-[#464255] dark:text-slate-100">
              Mijozlar sharhlari
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#F7C604]/18 px-2.5 py-0.5 text-xs font-bold text-[#9A7400] dark:text-[#F7C604]">
              <Star className="h-3 w-3 fill-[#F7C604] text-[#F7C604]" />
              {averageRating} / 5 ({totalAll})
            </span>
          </div>
          <p className="text-sm text-[#A3A3A3] dark:text-slate-400">
            Oxirgi qoldirilgan baho va fikrlar
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl bg-white p-1 shadow-xs dark:bg-slate-800">
            {FILTERS.map((filter) => (
              <Button
                key={filter.key}
                size="sm"
                variant={ratingFilter === filter.key ? 'primary' : 'ghost'}
                onClick={() => handleFilterChange(filter.key)}
              >
                {filter.label}
              </Button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="min-w-[36px] text-center text-xs font-medium text-[#A3A3A3] dark:text-slate-400">
              {total > 0 ? `${safeStartIndex + 1} / ${total}` : '0 / 0'}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrev}
              aria-label="Oldingi sharhlar"
              disabled={total <= 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleNext}
              aria-label="Keyingi sharhlar"
              disabled={total <= 1}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {total === 0 ? (
        <Card>
          <EmptyState
            title="Bu baho bo'yicha sharh topilmadi"
            message="Boshqa filtrni tanlab ko'ring."
          />
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {visibleItems.map((review, idx) => {
              const rating = Math.max(0, Math.min(5, Number(review.rating) || 0))
              const responsiveVisibility =
                idx === 0
                  ? 'flex'
                  : idx === 1
                    ? 'hidden md:flex'
                    : 'hidden xl:flex'

              return (
                <Card
                  key={review.id}
                  className={`h-full flex-col justify-between transition-shadow duration-150 hover:shadow-md ${responsiveVisibility}`}
                >
                  <div>
                    <CardHeader className="mb-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#00B074]/12 text-sm font-bold text-[#00B074]">
                          {getInitials(review.customerName)}
                        </div>
                        <div className="min-w-0">
                          <CardTitle className="truncate text-base">
                            {review.customerName}
                          </CardTitle>
                          <CardDescription className="truncate text-xs">
                            {formatDate(review.createdAt)}
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>

                    <p className="text-sm leading-relaxed text-[#464255]/85 dark:text-slate-300">
                      “{review.text}”
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-700/70">
                    <span className="truncate text-xs font-semibold text-[#00B074]">
                      {review.foodName}
                    </span>

                    <div
                      className="flex items-center gap-1"
                      aria-label={`Baho: ${rating} / 5`}
                    >
                      {Array.from({ length: 5 }, (_, starIdx) => (
                        <Star
                          key={starIdx}
                          className={`h-3.5 w-3.5 ${
                            starIdx < rating
                              ? 'fill-[#F7C604] text-[#F7C604]'
                              : 'text-slate-300 dark:text-slate-600'
                          }`}
                        />
                      ))}
                      <span className="ml-1 text-xs font-bold text-[#464255] dark:text-slate-200">
                        {rating.toFixed(1)}
                      </span>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>

          {total > 1 && (
            <div className="flex items-center justify-center gap-1.5">
              {filteredItems.map((review, idx) => (
                <button
                  key={review.id}
                  type="button"
                  onClick={() => setStartIndex(idx)}
                  aria-label={`${idx + 1}-sharhni ko'rsatish`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === safeStartIndex
                      ? 'w-6 bg-[#00B074]'
                      : 'w-2 bg-slate-300 hover:bg-slate-400 dark:bg-slate-600 dark:hover:bg-slate-500'
                  }`}
                />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  )
}
