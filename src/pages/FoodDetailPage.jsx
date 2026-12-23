import { useMemo } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Clock,
  Flame,
  MessageSquare,
  Pencil,
  ShoppingBag,
  Star,
  TrendingUp,
  Users,
  Utensils,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  ErrorState,
  LoadingState,
  StatusBadge,
} from '../components/ui'
import foodsData from '../data/foods.json'
import { useApi } from '../hooks/useApi'
import { ApiError, api } from '../lib/api'
import { formatCurrency, formatDate, getInitials } from '../lib/format'

function getMockFoodDetail(id) {
  const food = foodsData.foods.find((item) => String(item.id) === String(id)) || null
  if (!food) return null
  const reviews = foodsData.reviews.filter(
    (review) => String(review.foodId) === String(food.id)
  )
  return { food, reviews }
}

async function fetchFoodDetail(id) {
  try {
    const food = await api.get(`/foods/${encodeURIComponent(id)}`)
    if (!food) return null

    let reviews = []
    try {
      const reviewRes = await api.get(`/reviews?foodId=${encodeURIComponent(id)}`)
      reviews = Array.isArray(reviewRes) ? reviewRes : reviewRes?.items || []
    } catch {
      reviews = []
    }

    return { food, reviews }
  } catch (err) {
    if (err instanceof ApiError) {
      if (err.status === 404) return null
      throw err
    }
    // Backend hali ishlamayotgan bo'lsa, vaqtinchalik JSON dan foydalanamiz
    return getMockFoodDetail(id)
  }
}

function formatYAxis(value) {
  const num = Number(value) || 0
  if (num >= 1000000) {
    const millions = num / 1000000
    return `${Number.isInteger(millions) ? millions : millions.toFixed(1)}M`
  }
  if (num >= 1000) {
    return `${Math.round(num / 1000)}k`
  }
  return String(num)
}

function NutritionCard({ label, value, unit, colorClass }) {
  return (
    <div className={`rounded-xl p-3.5 ${colorClass}`}>
      <p className="text-xs font-medium text-[#464255]/75 dark:text-slate-300">
        {label}
      </p>
      <p className="mt-1 text-lg font-bold leading-tight">
        {value ?? 0}{' '}
        <span className="text-xs font-semibold opacity-80">{unit}</span>
      </p>
    </div>
  )
}

function RatingStars({ rating }) {
  const safeRating = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)))
  return (
    <div
      className="flex items-center gap-0.5"
      aria-label={`Baho: ${safeRating} / 5`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={
            star <= safeRating
              ? 'h-4 w-4 fill-[#F7C604] text-[#F7C604]'
              : 'h-4 w-4 text-slate-300 dark:text-slate-600'
          }
        />
      ))}
    </div>
  )
}

export default function FoodDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { data, loading, error, refetch } = useApi(
    () => fetchFoodDetail(id),
    [id]
  )

  const food = data?.food || null
  const reviews = useMemo(() => data?.reviews || [], [data?.reviews])

  const ingredients = useMemo(() => {
    if (!food?.ingredients) return []
    if (Array.isArray(food.ingredients)) return food.ingredients
    return String(food.ingredients)
      .split(/\r?\n|,/)
      .map((item) => item.trim())
      .filter(Boolean)
  }, [food])

  const nutrition = food?.nutrition || null
  const revenueStats = food?.revenueStats || null
  const weeklyRevenue = Array.isArray(revenueStats?.weekly)
    ? revenueStats.weekly
    : []

  const avgRating = useMemo(() => {
    if (typeof revenueStats?.avgRating === 'number') {
      return revenueStats.avgRating.toFixed(1)
    }
    if (reviews.length === 0) return '0.0'
    const sum = reviews.reduce((acc, r) => acc + (Number(r.rating) || 0), 0)
    return (sum / reviews.length).toFixed(1)
  }, [revenueStats, reviews])

  if (loading) {
    return (
      <Card>
        <LoadingState message="Taom ma'lumotlari yuklanmoqda..." />
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <ErrorState
          title="Ma'lumot yuklanmadi"
          message={error}
          onRetry={() => refetch()}
        />
      </Card>
    )
  }

  if (!food) {
    return (
      <Card>
        <EmptyState
          title="Taom topilmadi"
          message={`So'ralgan ID (#${id}) bo'yicha taom mavjud emas yoki o'chirilgan.`}
          action={
            <Button onClick={() => navigate('/foods')}>
              <ArrowLeft className="h-4 w-4" />
              Taomlar ro'yxatiga qaytish
            </Button>
          }
        />
      </Card>
    )
  }

  const categoryName = food.category?.name || food.categoryName || 'Taom'

  return (
    <div className="space-y-5">
      {/* Yuqori harakatlar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/foods">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Taomlar ro'yxati
          </Button>
        </Link>

        <Link to={`/foods/${encodeURIComponent(food.id)}/edit`}>
          <Button variant="secondary" size="sm">
            <Pencil className="h-4 w-4" />
            Tahrirlash
          </Button>
        </Link>
      </div>

      {/* Asosiy ma'lumot: rasm, nom, turkum, narx */}
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="h-52 w-full shrink-0 overflow-hidden rounded-2xl bg-[#F3F2F7] dark:bg-slate-700/60 sm:h-44 sm:w-44">
            {food.imageUrl ? (
              <img
                src={food.imageUrl}
                alt={food.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[#A3A3A3]">
                <Utensils className="h-10 w-10" />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge label={categoryName} tone="primary" />
              <StatusBadge
                label={food.isAvailable === false ? 'Mavjud emas' : 'Sotuvda bor'}
                tone={food.isAvailable === false ? 'danger' : 'success'}
              />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-[#464255] dark:text-slate-100 sm:text-3xl">
                {food.name}
              </h1>
              {food.description && (
                <p className="mt-1.5 text-sm leading-relaxed text-[#A3A3A3] dark:text-slate-400">
                  {food.description}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-2xl font-bold text-[#00B074]">
                {formatCurrency(food.price)}
              </p>

              <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#464255] dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F3F2F7] px-2.5 py-1.5 dark:bg-slate-700/70">
                  <Users className="h-3.5 w-3.5 text-[#00B074]" />
                  {food.servings || 1} porsiya
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F3F2F7] px-2.5 py-1.5 dark:bg-slate-700/70">
                  <Clock className="h-3.5 w-3.5 text-[#2D9CDB]" />
                  {food.cookMinutes || 0} daqiqa
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-[#F7C604]/18 px-2.5 py-1.5 text-[#9A7A00] dark:bg-[#F7C604]/20 dark:text-[#F7C604]">
                  <Star className="h-3.5 w-3.5 fill-[#F7C604] text-[#F7C604]" />
                  {avgRating} ({reviews.length})
                </span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Tarkibi va ozuqa qiymati */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Tarkibi</CardTitle>
              <CardDescription>Taom tayyorlashda ishlatiladigan mahsulotlar</CardDescription>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00B074]/12 text-[#00B074]">
              <Utensils className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            {ingredients.length === 0 ? (
              <EmptyState
                title="Tarkib kiritilmagan"
                message="Bu taom uchun mahsulotlar ro'yxati hali qo'shilmagan."
              />
            ) : (
              <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {ingredients.map((item, index) => (
                  <li
                    key={`${item}-${index}`}
                    className="flex items-start gap-2.5 rounded-xl bg-[#F3F2F7]/70 px-3 py-2.5 text-sm text-[#464255] dark:bg-slate-700/40 dark:text-slate-200"
                  >
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#00B074]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Ozuqa qiymati</CardTitle>
              <CardDescription>1 porsiya uchun o'rtacha ko'rsatkichlar</CardDescription>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF5B5B]/12 text-[#FF5B5B]">
              <Flame className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            {!nutrition ? (
              <EmptyState
                title="Ozuqa qiymati yo'q"
                message="Kaloriya va boshqa ko'rsatkichlar hali kiritilmagan."
              />
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <NutritionCard
                  label="Kaloriya"
                  value={nutrition.calories}
                  unit="kkal"
                  colorClass="bg-[#00B074]/12 text-[#00B074] dark:bg-[#00B074]/20"
                />
                <NutritionCard
                  label="Oqsil"
                  value={nutrition.protein}
                  unit="g"
                  colorClass="bg-[#2D9CDB]/12 text-[#2D9CDB] dark:bg-[#2D9CDB]/20"
                />
                <NutritionCard
                  label="Uglevod"
                  value={nutrition.carbs}
                  unit="g"
                  colorClass="bg-[#F7C604]/18 text-[#9A7A00] dark:bg-[#F7C604]/20 dark:text-[#F7C604]"
                />
                <NutritionCard
                  label="Yog'"
                  value={nutrition.fat}
                  unit="g"
                  colorClass="bg-[#FF5B5B]/12 text-[#FF5B5B] dark:bg-[#FF5B5B]/20"
                />
                <NutritionCard
                  label="Kletchatka"
                  value={nutrition.fiber}
                  unit="g"
                  colorClass="bg-[#F3F2F7] text-[#464255] dark:bg-slate-700/60 dark:text-slate-100"
                />
                <NutritionCard
                  label="Shakar"
                  value={nutrition.sugar}
                  unit="g"
                  colorClass="bg-[#F3F2F7] text-[#464255] dark:bg-slate-700/60 dark:text-slate-100"
                />
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Tushum grafigi (Recharts) */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Tushum grafigi</CardTitle>
            <CardDescription>Oxirgi 7 kunlik buyurtma va tushum dinamikasi</CardDescription>
          </div>
          <div className="flex flex-wrap gap-2.5 text-sm">
            <div className="inline-flex items-center gap-2 rounded-xl bg-[#00B074]/12 px-3 py-2 text-[#00B074] dark:bg-[#00B074]/20">
              <TrendingUp className="h-4 w-4 shrink-0" />
              <span className="font-bold">
                {formatCurrency(revenueStats?.totalRevenue || 0)}
              </span>
            </div>
            <div className="inline-flex items-center gap-2 rounded-xl bg-[#2D9CDB]/12 px-3 py-2 text-[#2D9CDB] dark:bg-[#2D9CDB]/20">
              <ShoppingBag className="h-4 w-4 shrink-0" />
              <span className="font-bold">
                {revenueStats?.totalOrders || 0} ta buyurtma
              </span>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {weeklyRevenue.length === 0 ? (
            <EmptyState
              title="Tushum ma'lumoti yo'q"
              message="Hozircha grafik uchun sotuv ma'lumotlari mavjud emas."
            />
          ) : (
            <div className="h-64 w-full min-w-0 sm:h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={weeklyRevenue}
                  margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="foodRevenueGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00B074" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#00B074" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94A3B8" strokeOpacity={0.25} />
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 12, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    width={52}
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    tickFormatter={formatYAxis}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(value, name) =>
                      name === 'revenue'
                        ? [formatCurrency(value), 'Tushum']
                        : [`${value} ta`, 'Buyurtmalar']
                    }
                    labelFormatter={(label) => `Kun: ${label}`}
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E2E8F0',
                      boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#00B074"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#foodRevenueGrad)"
                    activeDot={{ r: 5, fill: '#00B074', stroke: '#FFFFFF', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Sharhlar */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Sharhlar ({reviews.length})</CardTitle>
            <CardDescription>Mijozlarning shu taom haqidagi fikrlari</CardDescription>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#F7C604]/18 px-3 py-1.5 text-sm font-bold text-[#9A7A00] dark:bg-[#F7C604]/20 dark:text-[#F7C604]">
            <Star className="h-4 w-4 fill-[#F7C604] text-[#F7C604]" />
            <span>{avgRating}</span>
          </div>
        </CardHeader>

        <CardContent>
          {reviews.length === 0 ? (
            <EmptyState
              title="Hozircha sharhlar yo'q"
              message="Mijozlar bu taom haqida hali fikr qoldirmagan."
            />
          ) : (
            <div className="space-y-3">
              {reviews.map((review) => {
                const reviewerName = review.userName || review.user?.name || 'Mijoz'
                return (
                  <div
                    key={review.id}
                    className="rounded-2xl border border-slate-100 bg-[#F3F2F7]/60 p-4 dark:border-slate-700/70 dark:bg-slate-700/35"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#00B074]/15 text-xs font-bold text-[#00B074]">
                          {getInitials(reviewerName)}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[#464255] dark:text-slate-100">
                            {reviewerName}
                          </p>
                          <p className="text-xs text-[#A3A3A3] dark:text-slate-400">
                            {formatDate(review.createdAt)}
                          </p>
                        </div>
                      </div>

                      <RatingStars rating={review.rating} />
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-[#464255] dark:text-slate-200">
                      {review.text}
                    </p>

                    {review.reply && (
                      <div className="mt-3 rounded-xl border-l-4 border-[#00B074] bg-white p-3 dark:bg-slate-800/90">
                        <p className="flex items-center gap-1.5 text-xs font-bold text-[#00B074]">
                          <MessageSquare className="h-3.5 w-3.5" />
                          Restoran javobi
                        </p>
                        <p className="mt-1 text-sm text-[#464255]/85 dark:text-slate-300">
                          {review.reply}
                        </p>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}