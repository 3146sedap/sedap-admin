import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  Clock,
  Image as ImageIcon,
  Plus,
  Save,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react'
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  ErrorState,
  Field,
  LoadingState,
  StatusBadge,
} from '../components/ui'
import { useApi } from '../hooks/useApi'
import { ApiError, api } from '../lib/api'
import {
  addDemoFood,
  getDemoFoodById,
  getDemoFoodsData,
  updateDemoFood,
} from '../lib/foodsStore'
import { formatCurrency } from '../lib/format'

const QUICK_IMAGES = [
  {
    label: 'Osh / Milliy',
    url: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=600&q=80',
  },
  {
    label: 'Burger',
    url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80',
  },
  {
    label: 'Pitsa',
    url: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=600&q=80',
  },
  {
    label: 'Ichimlik',
    url: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600&q=80',
  },
]

const EMPTY_FORM = {
  name: '',
  categoryId: 'cat-1',
  price: '',
  description: '',
  imageUrl: '',
  servings: '1',
  cookMinutes: '15',
  isAvailable: true,
  calories: '',
  protein: '',
  carbs: '',
  fat: '',
}

function buildInitialForm(food, categories) {
  if (food) {
    return {
      name: food.name || '',
      categoryId: food.categoryId || food.category?.id || categories[0]?.id || '',
      price: food.price != null ? String(food.price) : '',
      description: food.description || '',
      imageUrl: food.imageUrl || '',
      servings: food.servings != null ? String(food.servings) : '1',
      cookMinutes: food.cookMinutes != null ? String(food.cookMinutes) : '15',
      isAvailable: food.isAvailable !== false,
      calories: food.nutrition?.calories ? String(food.nutrition.calories) : '',
      protein: food.nutrition?.protein ? String(food.nutrition.protein) : '',
      carbs: food.nutrition?.carbs ? String(food.nutrition.carbs) : '',
      fat: food.nutrition?.fat ? String(food.nutrition.fat) : '',
    }
  }
  return {
    ...EMPTY_FORM,
    categoryId: categories[0]?.id || 'cat-1',
  }
}

export default function FoodFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)

  const { data, loading, error, refetch } = useApi(async () => {
    try {
      const [categoriesRes, foodRes] = await Promise.all([
        api.get('/categories'),
        isEdit ? api.get(`/foods/${encodeURIComponent(id)}`) : Promise.resolve(null),
      ])
      const categories = Array.isArray(categoriesRes)
        ? categoriesRes
        : Array.isArray(categoriesRes?.items)
          ? categoriesRes.items
          : []
      return {
        categories,
        food: foodRes,
        isFallback: false,
      }
    } catch (err) {
      if (err instanceof ApiError) throw err
      const demo = getDemoFoodsData()
      return {
        categories: demo.categories,
        food: isEdit ? getDemoFoodById(id) : null,
        isFallback: true,
      }
    }
  }, [id, isEdit])

  const categories = useMemo(() => data?.categories || [], [data])

  return (
    <div className="space-y-6">
      {/* Sarlavha */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Link to="/foods">
            <Button variant="outline" size="sm" aria-label="Orqaga">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-[#464255] dark:text-white">
              {isEdit ? 'Taomni tahrirlash' : 'Yangi taom qo‘shish'}
            </h1>
            <p className="mt-1 text-sm text-[#A3A3A3] dark:text-slate-400">
              {isEdit
                ? "Taom ma'lumotlarini o'zgartiring va saqlang"
                : "Menyuga yangi taom yoki ichimlik qo'shing"}
            </p>
          </div>
        </div>

        {data?.isFallback && (
          <StatusBadge tone="warning" label="Demo ma'lumot (JSON)" />
        )}
      </div>

      {/* 1. Yuklanmoqda */}
      {loading && (
        <Card>
          <LoadingState message="Forma yuklanmoqda..." />
        </Card>
      )}

      {/* 2. Xato */}
      {!loading && error && (
        <Card>
          <ErrorState
            title="Ma'lumot yuklanmadi"
            message={error}
            onRetry={refetch}
          />
        </Card>
      )}

      {/* 3. Tahrirlashda taom topilmadi */}
      {!loading && !error && isEdit && !data?.food && (
        <Card>
          <EmptyState
            title="Taom topilmadi"
            message="Tahrirlamoqchi bo‘lgan taom mavjud emas yoki o‘chirilgan."
            action={
              <Link to="/foods">
                <Button>
                  <ArrowLeft className="h-4 w-4" />
                  Foods ga qaytish
                </Button>
              </Link>
            }
          />
        </Card>
      )}

      {/* 4. Forma */}
      {!loading && !error && (!isEdit || data?.food) && (
        <FoodFormEditor
          key={isEdit ? `edit-${data?.food?.id || id}` : 'create'}
          id={id}
          isEdit={isEdit}
          initialFood={data?.food || null}
          categories={categories}
          isFallback={Boolean(data?.isFallback)}
        />
      )}
    </div>
  )
}

function FoodFormEditor({ id, isEdit, initialFood, categories, isFallback }) {
  const navigate = useNavigate()

  const [form, setForm] = useState(() =>
    buildInitialForm(initialFood, categories)
  )
  const [ingredients, setIngredients] = useState(() =>
    Array.isArray(initialFood?.ingredients) ? initialFood.ingredients : []
  )
  const [ingredientInput, setIngredientInput] = useState('')
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [previewImgFailed, setPreviewImgFailed] = useState(false)

  const selectedCategory = useMemo(
    () =>
      categories.find((c) => String(c.id) === String(form.categoryId)) || null,
    [categories, form.categoryId]
  )

  const handleChange = (field) => (e) => {
    const value =
      e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm((prev) => ({ ...prev, [field]: value }))
    if (field === 'imageUrl') setPreviewImgFailed(false)
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
    if (submitError) setSubmitError('')
  }

  const handleAddIngredient = () => {
    const trimmed = ingredientInput.trim()
    if (!trimmed) return
    if (ingredients.some((i) => i.toLowerCase() === trimmed.toLowerCase())) {
      setIngredientInput('')
      return
    }
    setIngredients((prev) => [...prev, trimmed])
    setIngredientInput('')
  }

  const handleRemoveIngredient = (index) => {
    setIngredients((prev) => prev.filter((_, idx) => idx !== index))
  }

  const validate = () => {
    const nextErrors = {}
    if (!form.name.trim()) {
      nextErrors.name = 'Taom nomini kiriting'
    } else if (form.name.trim().length < 2) {
      nextErrors.name = "Taom nomi kamida 2 ta harfdan iborat bo'lsin"
    }

    if (!form.categoryId) {
      nextErrors.categoryId = 'Kategoriyani tanlang'
    }

    const numericPrice = Number(form.price)
    if (!form.price || Number.isNaN(numericPrice) || numericPrice <= 0) {
      nextErrors.price = "Narx 0 dan katta son bo'lishi kerak"
    }

    const cookMinutes = Number(form.cookMinutes)
    if (Number.isNaN(cookMinutes) || cookMinutes < 1) {
      nextErrors.cookMinutes = "Tayyorlash vaqti kamida 1 daqiqa bo'lsin"
    }

    const servings = Number(form.servings)
    if (Number.isNaN(servings) || servings < 1) {
      nextErrors.servings = "Porsiya kamida 1 ta bo'lsin"
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError('')

    if (!validate()) return

    const pendingIngredient = ingredientInput.trim()
    const finalIngredients =
      pendingIngredient &&
      !ingredients.some(
        (i) => i.toLowerCase() === pendingIngredient.toLowerCase()
      )
        ? [...ingredients, pendingIngredient]
        : ingredients

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      categoryId: form.categoryId,
      price: Math.round(Number(form.price)),
      imageUrl: form.imageUrl.trim(),
      servings: Math.max(1, Math.round(Number(form.servings) || 1)),
      cookMinutes: Math.max(1, Math.round(Number(form.cookMinutes) || 15)),
      isAvailable: Boolean(form.isAvailable),
      ingredients: finalIngredients,
      nutrition: {
        calories: Math.max(0, Number(form.calories) || 0),
        protein: Math.max(0, Number(form.protein) || 0),
        carbs: Math.max(0, Number(form.carbs) || 0),
        fat: Math.max(0, Number(form.fat) || 0),
        fiber: 0,
        sugar: 0,
      },
    }

    setSubmitting(true)
    try {
      let savedName = payload.name
      if (!isFallback) {
        const result = isEdit
          ? await api.patch(`/foods/${encodeURIComponent(id)}`, payload)
          : await api.post('/foods', payload)
        savedName = result?.name || payload.name
      } else {
        await new Promise((r) => setTimeout(r, 250))
        if (isEdit) {
          const updated = updateDemoFood(id, payload)
          if (!updated) {
            throw new Error('Yangilash uchun taom topilmadi')
          }
          savedName = updated.name
        } else {
          const created = addDemoFood(payload)
          savedName = created.name
        }
      }

      navigate('/foods', {
        state: {
          notice: isEdit
            ? `“${savedName}” muvaffaqiyatli yangilandi.`
            : `“${savedName}” menyuga qo‘shildi.`,
        },
      })
    } catch (err) {
      setSubmitError(
        err?.message || "Taomni saqlashda xatolik yuz berdi. Qayta urinib ko'ring."
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="grid grid-cols-1 gap-6 lg:grid-cols-3"
    >
          <div className="space-y-6 lg:col-span-2">
            {submitError && (
              <div
                role="alert"
                className="flex items-center gap-2.5 rounded-xl border border-[#FF5B5B]/30 bg-[#FF5B5B]/10 px-4 py-3 text-sm font-medium text-[#FF5B5B]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                {submitError}
              </div>
            )}

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Asosiy ma’lumotlar</CardTitle>
                  <CardDescription>
                    Taom nomi, kategoriyasi, narxi va qisqa tavsifi
                  </CardDescription>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <Field
                  id="food-name"
                  label="Taom nomi *"
                  placeholder="Masalan: Beshbarmoq"
                  value={form.name}
                  onChange={handleChange('name')}
                  error={errors.name}
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field
                    id="food-category"
                    label="Kategoriya *"
                    error={errors.categoryId}
                  >
                    <select
                      id="food-category"
                      value={form.categoryId}
                      onChange={handleChange('categoryId')}
                      className={`h-[42px] w-full rounded-xl border bg-white px-3.5 text-sm text-[#464255] transition focus:outline-none focus:ring-2 dark:bg-slate-900/70 dark:text-slate-100 ${
                        errors.categoryId
                          ? 'border-[#FF5B5B] focus:border-[#FF5B5B] focus:ring-[#FF5B5B]/20'
                          : 'border-slate-200 focus:border-[#00B074] focus:ring-[#00B074]/20 dark:border-slate-700'
                      }`}
                    >
                      <option value="">Kategoriyani tanlang</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field
                    id="food-price"
                    label="Narxi (so‘m) *"
                    type="number"
                    min="0"
                    step="500"
                    placeholder="45000"
                    value={form.price}
                    onChange={handleChange('price')}
                    error={errors.price}
                  />
                </div>

                <Field id="food-description" label="Tavsifi">
                  <textarea
                    id="food-description"
                    rows={3}
                    placeholder="Taom haqida qisqacha ma'lumot yozing..."
                    value={form.description}
                    onChange={handleChange('description')}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#464255] placeholder-[#A3A3A3] transition focus:border-[#00B074] focus:outline-none focus:ring-2 focus:ring-[#00B074]/20 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100 dark:placeholder-slate-500"
                  />
                </Field>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field
                    id="food-cook-minutes"
                    label="Tayyorlash vaqti (daqiqa)"
                    type="number"
                    min="1"
                    value={form.cookMinutes}
                    onChange={handleChange('cookMinutes')}
                    error={errors.cookMinutes}
                  />

                  <Field
                    id="food-servings"
                    label="Porsiya soni"
                    type="number"
                    min="1"
                    value={form.servings}
                    onChange={handleChange('servings')}
                    error={errors.servings}
                  />
                </div>

                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-[#F3F2F7]/50 px-4 py-3 dark:border-slate-700 dark:bg-slate-900/50">
                  <div>
                    <p className="text-sm font-semibold text-[#464255] dark:text-slate-100">
                      Sotuvda mavjud
                    </p>
                    <p className="text-xs text-[#A3A3A3] dark:text-slate-400">
                      O‘chirib qo‘yilsa, taom “Tugagan” holatda chiqadi
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={form.isAvailable}
                    onChange={handleChange('isAvailable')}
                    className="h-5 w-5 accent-[#00B074] cursor-pointer"
                  />
                </label>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Rasm</CardTitle>
                  <CardDescription>
                    Rasm havolasini (URL) kiriting yoki tayyor namunani tanlang
                  </CardDescription>
                </div>
              </CardHeader>

              <CardContent className="space-y-3">
                <Field
                  id="food-image"
                  icon={ImageIcon}
                  placeholder="https://images.unsplash.com/..."
                  value={form.imageUrl}
                  onChange={handleChange('imageUrl')}
                />

                <div className="flex flex-wrap gap-2">
                  {QUICK_IMAGES.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        setForm((prev) => ({ ...prev, imageUrl: item.url }))
                        setPreviewImgFailed(false)
                      }}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        form.imageUrl === item.url
                          ? 'border-[#00B074] bg-[#00B074]/10 text-[#00B074]'
                          : 'border-slate-200 bg-white text-[#464255] hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Tarkibi va ozuqa qiymati</CardTitle>
                  <CardDescription>
                    Ixtiyoriy — ingredientlar va kaloriya ma’lumotlari
                  </CardDescription>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <div className="flex-1">
                    <Field
                      id="food-ingredient"
                      placeholder="Masalan: Mol go'shti (120 g)"
                      value={ingredientInput}
                      onChange={(e) => setIngredientInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          handleAddIngredient()
                        }
                      }}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={handleAddIngredient}
                    className="h-[42px] shrink-0"
                  >
                    <Plus className="h-4 w-4" />
                    Qo‘shish
                  </Button>
                </div>

                {ingredients.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {ingredients.map((item, idx) => (
                      <span
                        key={`${item}-${idx}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#00B074]/12 px-3 py-1 text-xs font-semibold text-[#00B074]"
                      >
                        {item}
                        <button
                          type="button"
                          onClick={() => handleRemoveIngredient(idx)}
                          className="rounded-full p-0.5 hover:bg-[#00B074]/20 cursor-pointer"
                          aria-label={`${item} ni olib tashlash`}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <Field
                    id="food-calories"
                    label="Kaloriya (kkal)"
                    type="number"
                    min="0"
                    placeholder="520"
                    value={form.calories}
                    onChange={handleChange('calories')}
                  />
                  <Field
                    id="food-protein"
                    label="Oqsil (g)"
                    type="number"
                    min="0"
                    placeholder="24"
                    value={form.protein}
                    onChange={handleChange('protein')}
                  />
                  <Field
                    id="food-carbs"
                    label="Uglevod (g)"
                    type="number"
                    min="0"
                    placeholder="48"
                    value={form.carbs}
                    onChange={handleChange('carbs')}
                  />
                  <Field
                    id="food-fat"
                    label="Yog‘ (g)"
                    type="number"
                    min="0"
                    placeholder="18"
                    value={form.fat}
                    onChange={handleChange('fat')}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* O'ng ustun: Ko'rinishi (Live preview) va Saqlash */}
          <div className="space-y-6">
            <Card className="lg:sticky lg:top-6">
              <CardHeader>
                <div>
                  <CardTitle>Ko‘rinishi</CardTitle>
                  <CardDescription>
                    Foods sahifasida shunday chiqadi
                  </CardDescription>
                </div>
              </CardHeader>

              <div className="flex flex-col items-center rounded-2xl bg-[#F3F2F7]/70 p-5 text-center dark:bg-slate-900/60">
                <div className="h-28 w-28 overflow-hidden rounded-full border-4 border-white bg-white shadow-md dark:border-slate-800 dark:bg-slate-700">
                  {form.imageUrl.trim() && !previewImgFailed ? (
                    <img
                      src={form.imageUrl.trim()}
                      alt={form.name || 'Taom rasmi'}
                      onError={() => setPreviewImgFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[#00B074]">
                      <UtensilsCrossed className="h-9 w-9 opacity-70" />
                    </div>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
                  <StatusBadge
                    tone="info"
                    label={selectedCategory?.name || 'Kategoriya'}
                  />
                  <StatusBadge
                    tone={form.isAvailable ? 'success' : 'danger'}
                    label={form.isAvailable ? 'Mavjud' : 'Tugagan'}
                  />
                </div>

                <p className="mt-2.5 text-base font-bold text-[#464255] dark:text-white">
                  {form.name.trim() || 'Taom nomi'}
                </p>

                <p className="mt-1 line-clamp-2 text-xs text-[#A3A3A3] dark:text-slate-400">
                  {form.description.trim() ||
                    "Taom tavsifi bu yerda ko'rinadi"}
                </p>

                <p className="mt-3 text-lg font-extrabold text-[#00B074]">
                  {formatCurrency(Number(form.price) || 0)}
                </p>

                <div className="mt-3 flex items-center gap-4 text-xs font-medium text-[#464255] dark:text-slate-300">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-[#00B074]" />
                    {form.cookMinutes || 15} daq
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-[#2D9CDB]" />
                    {form.servings || 1} porsiya
                  </span>
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-2.5">
                <Button type="submit" size="lg" loading={submitting} className="w-full">
                  <Save className="h-4 w-4" />
                  {isEdit ? 'O‘zgarishlarni saqlash' : 'Taomni qo‘shish'}
                </Button>

                <Link to="/foods" className="block">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    disabled={submitting}
                  >
                    Bekor qilish
                  </Button>
                </Link>
              </div>
            </Card>
      </div>
    </form>
  )
}
