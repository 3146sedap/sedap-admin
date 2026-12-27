import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  CheckCircle2,
  Plus,
  RotateCcw,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  TrendingUp,
  UtensilsCrossed,
  X,
} from 'lucide-react'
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
import FoodCard from '../components/foods/FoodCard'
import FoodComparisonChart from '../components/foods/FoodComparisonChart'
import { getDemoFoodsData, saveDemoFoods } from '../lib/foodsStore'
import { useApi } from '../hooks/useApi'
import { ApiError, api } from '../lib/api'
import { formatCurrency } from '../lib/format'

const ITEMS_PER_PAGE = 6
const MAX_COMPARE = 5

const AVAILABILITY_TABS = [
  { key: 'all', label: 'Barchasi' },
  { key: 'available', label: 'Mavjud' },
  { key: 'unavailable', label: 'Tugagan' },
]

function normalizeFoodsPayload(foodsRes, categoriesRes) {
  const foodsList = Array.isArray(foodsRes)
    ? foodsRes
    : Array.isArray(foodsRes?.items)
      ? foodsRes.items
      : Array.isArray(foodsRes?.foods)
        ? foodsRes.foods
        : []

  const categoriesList = Array.isArray(categoriesRes)
    ? categoriesRes
    : Array.isArray(categoriesRes?.items)
      ? categoriesRes.items
      : Array.isArray(categoriesRes?.categories)
        ? categoriesRes.categories
        : []

  const derivedCategories =
    categoriesList.length > 0
      ? categoriesList
      : Array.from(
          new Map(
            foodsList
              .filter((f) => f.category?.id)
              .map((f) => [f.category.id, f.category])
          ).values()
        )

  return { foods: foodsList, categories: derivedCategories }
}

export default function FoodsPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [availabilityFilter, setAvailabilityFilter] = useState('all')
  const [sortBy, setSortBy] = useState('newest')
  const [currentPage, setCurrentPage] = useState(1)
  const [compareIds, setCompareIds] = useState([])
  const [duplicatingId, setDuplicatingId] = useState(null)
  const [togglingId, setTogglingId] = useState(null)
  const [notice, setNotice] = useState(() =>
    location.state?.notice
      ? { type: 'success', message: location.state.notice }
      : null
  )
  const noticeTimerRef = useRef(null)

  useEffect(() => {
    if (location.state?.notice) {
      navigate(location.pathname, { replace: true, state: {} })
    }
    return () => {
      if (noticeTimerRef.current) {
        clearTimeout(noticeTimerRef.current)
      }
    }
  }, [location.pathname, location.state?.notice, navigate])

  const { data, loading, error, refetch, setData } = useApi(async () => {
    try {
      const [foodsRes, categoriesRes] = await Promise.all([
        api.get('/foods?limit=100'),
        api.get('/categories').catch(() => []),
      ])
      const normalized = normalizeFoodsPayload(foodsRes, categoriesRes)
      return {
        ...normalized,
        isFallback: false,
      }
    } catch (err) {
      if (err instanceof ApiError) throw err
      // Backend hali ishga tushirilmagan bo'lsa, vaqtinchalik JSON + localStorage dan foydalanamiz
      const demo = getDemoFoodsData()
      return {
        foods: demo.foods,
        categories: demo.categories,
        isFallback: true,
      }
    }
  }, [])

  const foods = useMemo(() => data?.foods || [], [data])
  const categories = useMemo(() => data?.categories || [], [data])

  const showNotice = (type, message) => {
    setNotice({ type, message })
    if (noticeTimerRef.current) {
      clearTimeout(noticeTimerRef.current)
    }
    noticeTimerRef.current = setTimeout(() => {
      setNotice(null)
    }, 3500)
  }

  const stats = useMemo(() => {
    const total = foods.length
    const available = foods.filter((f) => f.isAvailable).length
    const totalOrders = foods.reduce(
      (sum, f) => sum + Number(f.revenueStats?.totalOrders ?? 0),
      0
    )
    const avgPrice =
      total > 0
        ? foods.reduce((sum, f) => sum + Number(f.price ?? 0), 0) / total
        : 0

    return { total, available, unavailable: total - available, totalOrders, avgPrice }
  }, [foods])

  const filteredFoods = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    const list = foods.filter((food) => {
      if (availabilityFilter === 'available' && !food.isAvailable) return false
      if (availabilityFilter === 'unavailable' && food.isAvailable) return false
      if (
        categoryFilter !== 'all' &&
        String(food.categoryId || food.category?.id) !== String(categoryFilter)
      ) {
        return false
      }
      if (query) {
        const haystack = `${food.name || ''} ${food.description || ''} ${
          food.category?.name || ''
        } ${(food.ingredients || []).join(' ')}`.toLowerCase()
        if (!haystack.includes(query)) return false
      }
      return true
    })

    if (sortBy === 'newest') {
      return list
    }
    return [...list].sort((a, b) => {
      if (sortBy === 'price_asc') return Number(a.price) - Number(b.price)
      if (sortBy === 'price_desc') return Number(b.price) - Number(a.price)
      if (sortBy === 'rating') {
        return (
          Number(b.revenueStats?.avgRating ?? 0) -
          Number(a.revenueStats?.avgRating ?? 0)
        )
      }
      if (sortBy === 'name') {
        return String(a.name).localeCompare(String(b.name), 'uz')
      }
      return (
        Number(b.revenueStats?.totalOrders ?? 0) -
        Number(a.revenueStats?.totalOrders ?? 0)
      )
    })
  }, [foods, searchQuery, categoryFilter, availabilityFilter, sortBy])

  const totalPages = Math.max(1, Math.ceil(filteredFoods.length / ITEMS_PER_PAGE))
  const safePage = Math.min(currentPage, totalPages)

  const paginatedFoods = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE
    return filteredFoods.slice(start, start + ITEMS_PER_PAGE)
  }, [filteredFoods, safePage])

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    categoryFilter !== 'all' ||
    availabilityFilter !== 'all' ||
    sortBy !== 'newest'

  const resetFilters = () => {
    setSearchQuery('')
    setCategoryFilter('all')
    setAvailabilityFilter('all')
    setSortBy('newest')
    setCurrentPage(1)
  }

  const handleToggleCompare = (foodId) => {
    setCompareIds((prev) => {
      const exists = prev.some((id) => String(id) === String(foodId))
      if (exists) {
        return prev.filter((id) => String(id) !== String(foodId))
      }
      if (prev.length >= MAX_COMPARE) {
        showNotice('warning', `Bir vaqtda ko‘pi bilan ${MAX_COMPARE} ta taomni taqqoslash mumkin.`)
        return prev
      }
      return [...prev, foodId]
    })
  }

  const handleDuplicate = async (food) => {
    setDuplicatingId(food.id)
    const duplicatePayload = {
      name: `${food.name} (nusxa)`,
      description: food.description || '',
      categoryId: food.categoryId || food.category?.id || '',
      price: Number(food.price) || 0,
      imageUrl: food.imageUrl || '',
      servings: Number(food.servings) || 1,
      cookMinutes: Number(food.cookMinutes) || 15,
      isAvailable: false,
      ingredients: Array.isArray(food.ingredients) ? [...food.ingredients] : [],
      nutrition: food.nutrition ? { ...food.nutrition } : undefined,
    }

    try {
      if (!data?.isFallback) {
        const created = await api.post('/foods', duplicatePayload)
        const nextFood = {
          ...food,
          ...created,
          category: created.category || food.category,
          revenueStats: created.revenueStats || {
            totalOrders: 0,
            totalRevenue: 0,
            avgRating: 0,
            weekly: [],
          },
        }
        setData((prev) => ({
          ...prev,
          foods: [nextFood, ...(prev?.foods || [])],
        }))
      } else {
        await new Promise((r) => setTimeout(r, 250))
        const cloned = {
          ...food,
          ...duplicatePayload,
          id: `copy-${Date.now()}`,
          category: food.category ? { ...food.category } : null,
          revenueStats: {
            totalOrders: 0,
            totalRevenue: 0,
            avgRating: 0,
            weekly: [],
          },
        }
        setData((prev) => {
          const nextFoods = [cloned, ...(prev?.foods || [])]
          saveDemoFoods(nextFoods)
          return {
            ...prev,
            foods: nextFoods,
          }
        })
      }
      setCurrentPage(1)
      showNotice('success', `“${food.name}” muvaffaqiyatli nusxalandi.`)
    } catch (err) {
      showNotice('error', err?.message || 'Taomni nusxalashda xatolik yuz berdi.')
    } finally {
      setDuplicatingId(null)
    }
  }

  const handleToggleAvailability = async (food) => {
    setTogglingId(food.id)
    const nextAvailable = !food.isAvailable
    try {
      if (!data?.isFallback) {
        await api.patch(`/foods/${encodeURIComponent(food.id)}`, {
          isAvailable: nextAvailable,
        })
      } else {
        await new Promise((r) => setTimeout(r, 200))
      }

      setData((prev) => {
        const nextFoods = (prev?.foods || []).map((item) =>
          String(item.id) === String(food.id)
            ? { ...item, isAvailable: nextAvailable }
            : item
        )
        if (prev?.isFallback) {
          saveDemoFoods(nextFoods)
        }
        return {
          ...prev,
          foods: nextFoods,
        }
      })
      showNotice(
        'success',
        `“${food.name}” holati: ${nextAvailable ? 'Mavjud' : 'Tugagan'}.`
      )
    } catch (err) {
      showNotice('error', err?.message || 'Holatni yangilab bo‘lmadi.')
    } finally {
      setTogglingId(null)
    }
  }

  return (
    <div className="space-y-6">
      {/* Sarlavha */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#464255] dark:text-white">
            Foods
          </h1>
          <p className="mt-1 text-sm text-[#A3A3A3] dark:text-slate-400">
            Menyu kartochkalari, qidiruv, taomni nusxalash va taqqoslash diagrammasi
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {data?.isFallback && (
            <StatusBadge tone="warning" label="Demo ma'lumot (JSON)" />
          )}
          <Link to="/foods/new">
            <Button>
              <Plus className="h-4 w-4" />
              Yangi taom
            </Button>
          </Link>
        </div>
      </div>

      {/* Bildirishnoma */}
      {notice && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
            notice.type === 'error'
              ? 'border-[#FF5B5B]/30 bg-[#FF5B5B]/10 text-[#FF5B5B]'
              : notice.type === 'warning'
                ? 'border-[#F7C604]/40 bg-[#F7C604]/15 text-[#8A6D00] dark:text-[#F7C604]'
                : 'border-[#00B074]/30 bg-[#00B074]/10 text-[#00B074]'
          }`}
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {notice.message}
          </span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="rounded-lg p-1 opacity-70 hover:opacity-100 cursor-pointer"
            aria-label="Yopish"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* 1. Yuklanmoqda holati */}
      {loading && (
        <Card>
          <LoadingState message="Taomlar ro‘yxati yuklanmoqda..." />
        </Card>
      )}

      {/* 2. Xato va qayta urinish holati */}
      {!loading && error && (
        <Card>
          <ErrorState
            title="Taomlarni yuklab bo‘lmadi"
            message={error}
            onRetry={refetch}
          />
        </Card>
      )}

      {/* 3. Bo'sh holat */}
      {!loading && !error && foods.length === 0 && (
        <Card>
          <EmptyState
            title="Hozircha taomlar yo‘q"
            message="Menyuni shakllantirish uchun birinchi taomni qo‘shing."
            action={
              <Link to="/foods/new">
                <Button>
                  <Plus className="h-4 w-4" />
                  Birinchi taomni qo‘shish
                </Button>
              </Link>
            }
          />
        </Card>
      )}

      {/* 4. Ma'lumot bor holati */}
      {!loading && !error && foods.length > 0 && (
        <>
          {/* Qisqa statistika */}
          <section
            aria-label="Taomlar statistikasi"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            <Card className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#00B074]/12 text-[#00B074]">
                <UtensilsCrossed className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#A3A3A3] dark:text-slate-400">
                  Jami taomlar
                </p>
                <p className="text-2xl font-extrabold text-[#464255] dark:text-white">
                  {stats.total}
                </p>
              </div>
            </Card>

            <Card className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#2D9CDB]/12 text-[#2D9CDB]">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#A3A3A3] dark:text-slate-400">
                  Mavjud / Tugagan
                </p>
                <p className="text-2xl font-extrabold text-[#464255] dark:text-white">
                  {stats.available}
                  <span className="ml-1.5 text-sm font-semibold text-[#FF5B5B]">
                    / {stats.unavailable}
                  </span>
                </p>
              </div>
            </Card>

            <Card className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F7C604]/18 text-[#9A7A00] dark:text-[#F7C604]">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#A3A3A3] dark:text-slate-400">
                  Jami buyurtmalar
                </p>
                <p className="text-2xl font-extrabold text-[#464255] dark:text-white">
                  {stats.totalOrders.toLocaleString('uz-UZ')}
                </p>
              </div>
            </Card>

            <Card className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FF5B5B]/12 text-[#FF5B5B]">
                <TrendingUp className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#A3A3A3] dark:text-slate-400">
                  O‘rtacha narx
                </p>
                <p className="truncate text-xl font-extrabold text-[#464255] dark:text-white">
                  {formatCurrency(stats.avgPrice)}
                </p>
              </div>
            </Card>
          </section>

          {/* Qidiruv va filtrlar */}
          <Card className="space-y-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
              <div className="md:col-span-5">
                <Field
                  id="food-search"
                  icon={Search}
                  placeholder="Taom nomi, tarkibi yoki kategoriya bo‘yicha qidirish..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value)
                    setCurrentPage(1)
                  }}
                  rightElement={
                    searchQuery ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('')
                          setCurrentPage(1)
                        }}
                        className="rounded-md p-0.5 text-[#A3A3A3] hover:text-[#464255] cursor-pointer dark:hover:text-white"
                        aria-label="Qidiruvni tozalash"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    ) : null
                  }
                />
              </div>

              <div className="md:col-span-3">
                <select
                  aria-label="Kategoriya bo‘yicha filtr"
                  value={categoryFilter}
                  onChange={(e) => {
                    setCategoryFilter(e.target.value)
                    setCurrentPage(1)
                  }}
                  className="h-[42px] w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#464255] focus:border-[#00B074] focus:outline-none focus:ring-2 focus:ring-[#00B074]/20 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100"
                >
                  <option value="all">Barcha kategoriyalar</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-4 flex items-center gap-2">
                <div className="relative flex-1">
                  <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A3A3A3]" />
                  <select
                    aria-label="Saralash"
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value)
                      setCurrentPage(1)
                    }}
                    className="h-[42px] w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm text-[#464255] focus:border-[#00B074] focus:outline-none focus:ring-2 focus:ring-[#00B074]/20 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100"
                  >
                    <option value="newest">Yangi qo‘shilgan</option>
                    <option value="popular">Eng ommabop</option>
                    <option value="rating">Yuqori reyting</option>
                    <option value="price_asc">Avval arzonlari</option>
                    <option value="price_desc">Avval qimmatlari</option>
                    <option value="name">Alifbo tartibida</option>
                  </select>
                </div>

                {hasActiveFilters && (
                  <Button
                    variant="outline"
                    size="md"
                    onClick={resetFilters}
                    title="Filtrlarni tozalash"
                    className="shrink-0"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {AVAILABILITY_TABS.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => {
                      setAvailabilityFilter(tab.key)
                      setCurrentPage(1)
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      availabilityFilter === tab.key
                        ? 'bg-[#00B074] text-white'
                        : 'bg-[#F3F2F7] text-[#464255] hover:bg-slate-200 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:bg-slate-700'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <p className="text-xs font-medium text-[#A3A3A3] dark:text-slate-400">
                Topildi:{' '}
                <strong className="text-[#464255] dark:text-slate-200">
                  {filteredFoods.length}
                </strong>{' '}
                ta taom
              </p>
            </div>
          </Card>

          {/* Taom kartochkalari */}
          {filteredFoods.length === 0 ? (
            <Card>
              <EmptyState
                title="Qidiruv bo‘yicha taom topilmadi"
                message="Qidiruv so‘zini o‘zgartiring yoki filtrlarni tozalab qayta urinib ko‘ring."
                action={
                  <Button variant="outline" size="sm" onClick={resetFilters}>
                    <RotateCcw className="h-3.5 w-3.5" />
                    Filtrlarni tozalash
                  </Button>
                }
              />
            </Card>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-x-5 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
                {paginatedFoods.map((food) => (
                  <FoodCard
                    key={food.id}
                    food={food}
                    isSelectedForCompare={compareIds.some(
                      (id) => String(id) === String(food.id)
                    )}
                    onToggleCompare={handleToggleCompare}
                    onDuplicate={handleDuplicate}
                    onToggleAvailability={handleToggleAvailability}
                    duplicating={String(duplicatingId) === String(food.id)}
                    toggling={String(togglingId) === String(food.id)}
                  />
                ))}
              </div>

              {filteredFoods.length > ITEMS_PER_PAGE && (
                <Card className="py-3">
                  <Pagination
                    page={safePage}
                    limit={ITEMS_PER_PAGE}
                    total={filteredFoods.length}
                    onPageChange={setCurrentPage}
                    className="border-t-0 pt-0"
                  />
                </Card>
              )}
            </div>
          )}

          {/* Taqqoslash diagrammasi */}
          <FoodComparisonChart
            foods={foods}
            selectedIds={compareIds}
            onRemoveSelected={(id) =>
              setCompareIds((prev) =>
                prev.filter((item) => String(item) !== String(id))
              )
            }
            onClearSelected={() => setCompareIds([])}
          />
        </>
      )}
    </div>
  )
}
