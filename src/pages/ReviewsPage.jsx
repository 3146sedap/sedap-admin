import { useMemo, useState } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  Field,
  LoadingState,
  Pagination,
  StatusBadge,
} from '../components/ui'
import FeaturedReviews from '../components/reviews/FeaturedReviews'
import ReviewCard from '../components/reviews/ReviewCard'
import StarRating from '../components/reviews/StarRating'
import { PERMISSIONS } from '../config/permissions'
import { useAuth } from '../context/AuthContext'
import fallbackReviews from '../data/reviews.json'
import { useApi } from '../hooks/useApi'
import { ApiError, api } from '../lib/api'

const ITEMS_PER_PAGE = 6

const FILTER_TABS = [
  { key: 'all', label: 'Barchasi' },
  { key: 'needs_reply', label: 'Javob kutilmoqda' },
  { key: 'replied', label: 'Javob berilgan' },
]

export default function ReviewsPage() {
  const { can } = useAuth()
  const canReply = can(PERMISSIONS.REVIEWS_REPLY)

  const [searchQuery, setSearchQuery] = useState('')
  const [replyFilter, setReplyFilter] = useState('all')
  const [selectedRating, setSelectedRating] = useState('all')
  const [sortBy, setSortBy] = useState('newest')
  const [currentPage, setCurrentPage] = useState(1)

  const { data, loading, error, refetch, setData } = useApi(async () => {
    try {
      const res = await api.get('/reviews?limit=50')
      return {
        items: Array.isArray(res?.items) ? res.items : [],
        isFallback: false,
      }
    } catch (err) {
      if (err instanceof ApiError) throw err
      // Backend hali ishga tushirilmagan bo'lsa vaqtinchalik JSON dan foydalanamiz
      return {
        items: fallbackReviews,
        isFallback: true,
      }
    }
  }, [])

  const reviews = useMemo(() => data?.items || [], [data])

  const featuredReviews = useMemo(() => {
    return [...reviews]
      .sort((a, b) => {
        if (b.rating !== a.rating) return b.rating - a.rating
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
      })
      .slice(0, 3)
  }, [reviews])

  const stats = useMemo(() => {
    const totalCount = reviews.length
    const ratingCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
    let ratingSum = 0
    let positiveCount = 0
    let repliedCount = 0

    for (const item of reviews) {
      ratingSum += item.rating
      ratingCounts[item.rating] = (ratingCounts[item.rating] || 0) + 1
      if (item.rating >= 4) positiveCount += 1
      if (item.reply) repliedCount += 1
    }

    return {
      totalCount,
      averageRating: totalCount > 0 ? ratingSum / totalCount : 0,
      ratingCounts,
      positivePercent:
        totalCount > 0 ? Math.round((positiveCount / totalCount) * 100) : 0,
      responseRate:
        totalCount > 0 ? Math.round((repliedCount / totalCount) * 100) : 0,
      needsReplyCount: totalCount - repliedCount,
      repliedCount,
    }
  }, [reviews])

  const filteredReviews = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    const filtered = reviews.filter((item) => {
      if (replyFilter === 'needs_reply' && item.reply) return false
      if (replyFilter === 'replied' && !item.reply) return false

      if (
        selectedRating !== 'all' &&
        item.rating !== Number(selectedRating)
      ) {
        return false
      }

      if (query) {
        const haystack = `${item.user?.name || ''} ${item.food?.name || ''} ${
          item.food?.category?.name || ''
        } #${item.orderId} ${item.text || ''}`.toLowerCase()
        if (!haystack.includes(query)) return false
      }

      return true
    })

    return [...filtered].sort((a, b) => {
      if (sortBy === 'highest') return b.rating - a.rating
      if (sortBy === 'lowest') return a.rating - b.rating
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })
  }, [reviews, searchQuery, replyFilter, selectedRating, sortBy])

  const totalPages = Math.max(
    1,
    Math.ceil(filteredReviews.length / ITEMS_PER_PAGE)
  )
  const safePage = Math.min(currentPage, totalPages)

  const paginatedReviews = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE
    return filteredReviews.slice(start, start + ITEMS_PER_PAGE)
  }, [filteredReviews, safePage])

  const handleSaveReply = async (reviewId, replyText) => {
    if (!data?.isFallback) {
      try {
        const updated = await api.patch(`/reviews/${reviewId}/reply`, {
          reply: replyText,
        })
        setData((prev) => ({
          ...prev,
          items: (prev?.items || []).map((item) =>
            item.id === reviewId ? updated : item
          ),
        }))
        return
      } catch (err) {
        if (err instanceof ApiError) throw err
      }
    }

    setData((prev) => ({
      ...prev,
      items: (prev?.items || []).map((item) =>
        item.id === reviewId ? { ...item, reply: replyText } : item
      ),
    }))
  }

  const resetFilters = () => {
    setSearchQuery('')
    setReplyFilter('all')
    setSelectedRating('all')
    setSortBy('newest')
    setCurrentPage(1)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#464255] dark:text-white">
            Reviews
          </h1>
          <p className="mt-1 text-sm text-[#A3A3A3] dark:text-slate-400">
            Mijozlar baholari, 3 ta tanlangan sharh va jamoa javoblari
          </p>
        </div>

        {data?.isFallback && (
          <StatusBadge tone="warning" label="Demo ma'lumot (JSON)" />
        )}
      </div>

      {loading && (
        <Card>
          <LoadingState message="Sharhlar yuklanmoqda..." />
        </Card>
      )}

      {!loading && error && (
        <Card>
          <ErrorState
            title="Sharhlarni yuklab bo'lmadi"
            message={error}
            onRetry={refetch}
          />
        </Card>
      )}

      {!loading && !error && reviews.length === 0 && (
        <Card>
          <EmptyState
            title="Hozircha sharhlar yo'q"
            message="Mijozlar yetkazilgan buyurtmalarga baho bergandan keyin bu yerda ko'rinadi."
          />
        </Card>
      )}

      {!loading && !error && reviews.length > 0 && (
        <>
          <FeaturedReviews reviews={featuredReviews} />

          <section
            className="grid grid-cols-1 gap-4 lg:grid-cols-3"
            aria-label="Reyting statistikasi"
          >
            <Card className="flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#A3A3A3] dark:text-slate-400">
                    Umumiy reyting
                  </p>
                  <div className="mt-2 flex items-baseline gap-1.5">
                    <span className="text-3xl font-bold text-[#464255] dark:text-white">
                      {stats.averageRating.toFixed(1)}
                    </span>
                    <span className="text-sm text-[#A3A3A3]">/ 5.0</span>
                  </div>
                  <div className="mt-2">
                    <StarRating rating={stats.averageRating} size={18} />
                  </div>
                </div>
                <StatusBadge
                  tone="success"
                  label={`${stats.positivePercent}% ijobiy`}
                />
              </div>

              <p className="text-xs text-[#A3A3A3] dark:text-slate-400">
                Jami <strong>{stats.totalCount}</strong> ta mijoz sharhi asosida
              </p>
            </Card>

            <Card>
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#A3A3A3] dark:text-slate-400">
                  Yulduzlar bo'yicha
                </p>
                {selectedRating !== 'all' && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRating('all')
                      setCurrentPage(1)
                    }}
                    className="text-xs font-semibold text-[#00B074] hover:underline cursor-pointer"
                  >
                    Tozalash
                  </button>
                )}
              </div>

              <div className="space-y-1.5">
                {[5, 4, 3, 2, 1].map((star) => {
                  const count = stats.ratingCounts[star] || 0
                  const percent =
                    stats.totalCount > 0
                      ? Math.round((count / stats.totalCount) * 100)
                      : 0
                  const isActive = Number(selectedRating) === star

                  return (
                    <button
                      key={star}
                      type="button"
                      onClick={() => {
                        setSelectedRating(isActive ? 'all' : String(star))
                        setCurrentPage(1)
                      }}
                      className={`grid w-full grid-cols-[40px_1fr_58px] items-center gap-2 rounded-lg px-2 py-1 text-left transition cursor-pointer ${
                        isActive
                          ? 'bg-[#00B074]/12 ring-1 ring-[#00B074]/30'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-700/50'
                      }`}
                    >
                      <span className="text-xs font-bold text-[#464255] dark:text-slate-200">
                        {star} ★
                      </span>
                      <div className="h-2 overflow-hidden rounded-full bg-[#F3F2F7] dark:bg-slate-700">
                        <div
                          className="h-full rounded-full bg-[#F7C604] transition-all"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <span className="text-right text-xs text-[#A3A3A3] dark:text-slate-400">
                        {count} ({percent}%)
                      </span>
                    </button>
                  )
                })}
              </div>
            </Card>

            <Card className="flex flex-col justify-between gap-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#A3A3A3] dark:text-slate-400">
                Javob ko'rsatkichlari
              </p>

              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-[#F3F2F7] p-3 text-center dark:bg-slate-900/60">
                  <p className="text-lg font-bold text-[#464255] dark:text-white">
                    {stats.responseRate}%
                  </p>
                  <p className="text-[11px] text-[#A3A3A3]">Javob foizi</p>
                </div>
                <div className="rounded-xl bg-[#F3F2F7] p-3 text-center dark:bg-slate-900/60">
                  <p className="text-lg font-bold text-[#F7C604]">
                    {stats.needsReplyCount}
                  </p>
                  <p className="text-[11px] text-[#A3A3A3]">Kutilmoqda</p>
                </div>
                <div className="rounded-xl bg-[#F3F2F7] p-3 text-center dark:bg-slate-900/60">
                  <p className="text-lg font-bold text-[#00B074]">
                    {stats.repliedCount}
                  </p>
                  <p className="text-[11px] text-[#A3A3A3]">Javob berilgan</p>
                </div>
              </div>
            </Card>
          </section>

          <section className="space-y-4" aria-label="Barcha sharhlar">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#464255] dark:text-slate-100">
                Barcha sharhlar
              </h2>
              <span className="text-xs font-medium text-[#A3A3A3] dark:text-slate-400">
                Topildi: {filteredReviews.length} ta
              </span>
            </div>

            <Card className="space-y-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap gap-2">
                  {FILTER_TABS.map((tab) => (
                    <Button
                      key={tab.key}
                      size="sm"
                      variant={replyFilter === tab.key ? 'primary' : 'outline'}
                      onClick={() => {
                        setReplyFilter(tab.key)
                        setCurrentPage(1)
                      }}
                    >
                      {tab.label}
                    </Button>
                  ))}
                </div>

                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                  <Field
                    icon={Search}
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value)
                      setCurrentPage(1)
                    }}
                    placeholder="Mijoz, taom yoki matn..."
                    aria-label="Sharhlarni qidirish"
                    className="w-full sm:w-64"
                  />

                  <div className="relative flex items-center">
                    <SlidersHorizontal className="pointer-events-none absolute left-3 h-4 w-4 text-[#A3A3A3]" />
                    <select
                      value={sortBy}
                      onChange={(e) => {
                        setSortBy(e.target.value)
                        setCurrentPage(1)
                      }}
                      aria-label="Saralash"
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white pr-3 pl-9 text-sm font-medium text-[#464255] focus:border-[#00B074] focus:outline-none focus:ring-2 focus:ring-[#00B074]/20 sm:w-48 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100"
                    >
                      <option value="newest">Eng yangilari</option>
                      <option value="highest">Eng yuqori baho</option>
                      <option value="lowest">Eng past baho</option>
                    </select>
                  </div>
                </div>
              </div>

              {selectedRating !== 'all' && (
                <div className="flex items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-700/70">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRating('all')
                      setCurrentPage(1)
                    }}
                    className="inline-flex items-center gap-1 rounded-full bg-[#00B074]/12 px-3 py-1 text-xs font-semibold text-[#00B074] cursor-pointer"
                  >
                    Faqat {selectedRating} ★
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </Card>

            {paginatedReviews.length === 0 ? (
              <Card>
                <EmptyState
                  title="Mos sharh topilmadi"
                  message="Qidiruv so'zini yoki filtrlarni o'zgartirib ko'ring."
                  action={
                    <Button variant="primary" size="sm" onClick={resetFilters}>
                      Filtrlarni tozalash
                    </Button>
                  }
                />
              </Card>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  {paginatedReviews.map((review) => (
                    <ReviewCard
                      key={review.id}
                      review={review}
                      canReply={canReply}
                      onSaveReply={handleSaveReply}
                    />
                  ))}
                </div>

                <Card className="py-3">
                  <Pagination
                    page={safePage}
                    limit={ITEMS_PER_PAGE}
                    total={filteredReviews.length}
                    onPageChange={setCurrentPage}
                    className="border-t-0 pt-0"
                  />
                </Card>
              </>
            )}
          </section>
        </>
      )}
    </div>
  )
}
