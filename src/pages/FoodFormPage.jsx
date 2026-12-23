import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Flame,
  Image as ImageIcon,
  Save,
  Users,
  Utensils,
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
import { formatCurrency } from '../lib/format'

const FALLBACK_CATEGORIES = [
  { id: 'cat-1', name: 'Milliy taomlar', group: 'food' },
  { id: 'cat-2', name: 'Fast food', group: 'food' },
  { id: 'cat-3', name: 'Shashlik va gril', group: 'food' },
  { id: 'cat-4', name: 'Ichimliklar', group: 'drink' },
]

const FALLBACK_FOODS = [
  {
    id: '1',
    name: 'Toshkentcha Osh',
    description:
      "Mol go'shti, devzira guruch, sariq sabzi, no'xat va mayiz bilan an'anaviy qozonda dimlab tayyorlangan osh.",
    categoryId: 'cat-1',
    price: 45000,
    imageUrl:
      'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=600&q=80',
    servings: 1,
    cookMinutes: 35,
    isAvailable: true,
    ingredients: [
      'Devzira guruch (150 g)',
      "Mol go'shti (120 g)",
      'Sariq sabzi (100 g)',
      'Piyoz (50 g)',
      "No'xat (30 g)",
      "Paxta yog'i (40 ml)",
      'Zira, tuz, sarimsoq',
    ],
    nutrition: {
      calories: 620,
      protein: 28,
      carbs: 74,
      fat: 22,
      fiber: 5,
      sugar: 4,
    },
  },
  {
    id: '2',
    name: 'Margarita Pitsa',
    description:
      "Yupqa qarsildoq xamir, yangi pomidor sousi, motsarella pishlog'i va rayhon barglari bilan tosh pechda pishirilgan klassik pitsa.",
    categoryId: 'cat-2',
    price: 68000,
    imageUrl:
      'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=600&q=80',
    servings: 2,
    cookMinutes: 15,
    isAvailable: true,
    ingredients: [
      "Bug'doy uni xamiri (220 g)",
      'Pomidor sousi (80 g)',
      "Motsarella pishlog'i (150 g)",
      'Yangi rayhon barglari (10 g)',
      "Zaytun yog'i (15 ml)",
      'Dengiz tuzi va oregano',
    ],
    nutrition: {
      calories: 540,
      protein: 21,
      carbs: 62,
      fat: 23,
      fiber: 3,
      sugar: 6,
    },
  },
  {
    id: '3',
    name: 'Tovuq Shashlik',
    description:
      "Ziravorlar va limon sharbatida marinadlangan yumshoq tovuq filesi, ko'mirda pishirilgan, piyoz va lavash bilan tortiladi.",
    categoryId: 'cat-3',
    price: 32000,
    imageUrl:
      'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80',
    servings: 1,
    cookMinutes: 20,
    isAvailable: true,
    ingredients: [
      'Tovuq filesi (180 g)',
      'Qizil va oq piyoz (40 g)',
      'Limon sharbati (10 ml)',
      'Paprika va qora murch',
      'Koriander va tuz',
      "Lavash va ko'katlar",
    ],
    nutrition: {
      calories: 380,
      protein: 36,
      carbs: 18,
      fat: 17,
      fiber: 2,
      sugar: 3,
    },
  },
]

const EMPTY_FORM = {
  name: '',
  categoryId: '',
  price: '',
  imageUrl: '',
  description: '',
  servings: '1',
  cookMinutes: '20',
  isAvailable: true,
  ingredientsText: '',
  calories: '',
  protein: '',
  carbs: '',
  fat: '',
  fiber: '',
  sugar: '',
}

function foodToForm(food) {
  const ingredientsText = Array.isArray(food.ingredients)
    ? food.ingredients.join('\n')
    : food.ingredients || ''

  const nutrition = food.nutrition || {}

  return {
    name: food.name || '',
    categoryId: food.categoryId || food.category?.id || '',
    price: food.price != null ? String(food.price) : '',
    imageUrl: food.imageUrl || '',
    description: food.description || '',
    servings: food.servings != null ? String(food.servings) : '1',
    cookMinutes: food.cookMinutes != null ? String(food.cookMinutes) : '20',
    isAvailable: food.isAvailable !== false,
    ingredientsText,
    calories: nutrition.calories != null ? String(nutrition.calories) : '',
    protein: nutrition.protein != null ? String(nutrition.protein) : '',
    carbs: nutrition.carbs != null ? String(nutrition.carbs) : '',
    fat: nutrition.fat != null ? String(nutrition.fat) : '',
    fiber: nutrition.fiber != null ? String(nutrition.fiber) : '',
    sugar: nutrition.sugar != null ? String(nutrition.sugar) : '',
  }
}

async function fetchFormInitialData(id) {
  let categories = []
  let usingMockCategories = false

  try {
    const res = await api.get('/categories')
    categories = Array.isArray(res) ? res : res?.items || []
  } catch (err) {
    if (err instanceof ApiError) throw err
    categories = FALLBACK_CATEGORIES
    usingMockCategories = true
  }

  if (!id) {
    return { categories, food: null, notFound: false, isDemo: usingMockCategories }
  }

  try {
    const food = await api.get(`/foods/${encodeURIComponent(id)}`)
    if (!food) {
      return { categories, food: null, notFound: true, isDemo: usingMockCategories }
    }
    return { categories, food, notFound: false, isDemo: usingMockCategories }
  } catch (err) {
    if (err instanceof ApiError) {
      if (err.status === 404) {
        return { categories, food: null, notFound: true, isDemo: usingMockCategories }
      }
      throw err
    }
    const found = FALLBACK_FOODS.find((item) => String(item.id) === String(id)) || null
    return { categories, food: found, notFound: !found, isDemo: true }
  }
}

function validateForm(form) {
  const errors = {}

  if (!form.name.trim()) {
    errors.name = 'Taom nomini kiriting'
  } else if (form.name.trim().length < 2) {
    errors.name = "Taom nomi kamida 2 ta belgidan iborat bo'lsin"
  }

  if (!form.categoryId) {
    errors.categoryId = 'Turkumni tanlang'
  }

  const priceNum = Number(form.price)
  if (form.price === '' || Number.isNaN(priceNum)) {
    errors.price = 'Narxni kiriting'
  } else if (!Number.isInteger(priceNum) || priceNum <= 0) {
    errors.price = "Narx 0 dan katta butun son (so'm) bo'lishi kerak"
  }

  if (form.imageUrl.trim()) {
    try {
      const parsed = new URL(form.imageUrl.trim())
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        errors.imageUrl = "Faqat http:// yoki https:// havola bo'lishi mumkin"
      }
    } catch {
      errors.imageUrl = "To'g'ri rasm havolasini kiriting"
    }
  }

  const servingsNum = Number(form.servings)
  if (!Number.isInteger(servingsNum) || servingsNum < 1) {
    errors.servings = "Porsiya kamida 1 bo'lishi kerak"
  }

  const cookNum = Number(form.cookMinutes)
  if (!Number.isInteger(cookNum) || cookNum < 1) {
    errors.cookMinutes = "Tayyorlash vaqti kamida 1 daqiqa bo'lishi kerak"
  }

  const nutritionKeys = ['calories', 'protein', 'carbs', 'fat', 'fiber', 'sugar']
  for (const key of nutritionKeys) {
    if (form[key] !== '') {
      const val = Number(form[key])
      if (Number.isNaN(val) || val < 0) {
        errors[key] = "Manfiy bo'lmagan son kiriting"
      }
    }
  }

  return errors
}

function buildPayload(form) {
  const ingredients = form.ingredientsText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)

  const nutrition = {}
  for (const key of ['calories', 'protein', 'carbs', 'fat', 'fiber', 'sugar']) {
    nutrition[key] = form[key] === '' ? 0 : Number(form[key])
  }

  return {
    name: form.name.trim(),
    categoryId: form.categoryId,
    price: Number(form.price),
    imageUrl: form.imageUrl.trim() || null,
    description: form.description.trim(),
    servings: Number(form.servings),
    cookMinutes: Number(form.cookMinutes),
    isAvailable: Boolean(form.isAvailable),
    ingredients,
    nutrition,
  }
}

export default function FoodFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)

  const { data, loading, error, refetch } = useApi(
    () => fetchFormInitialData(id),
    [id]
  )

  if (loading) {
    return (
      <Card>
        <LoadingState
          message={
            isEdit
              ? "Taom ma'lumotlari yuklanmoqda..."
              : 'Forma tayyorlanmoqda...'
          }
        />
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

  if (isEdit && data?.notFound) {
    return (
      <Card>
        <EmptyState
          title="Taom topilmadi"
          message={`Tahrirlash uchun so'ralgan ID (#${id}) bo'yicha taom mavjud emas.`}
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

  const formKey = isEdit ? `edit-${data?.food?.id ?? id}` : 'new'
  return <FoodFormContent key={formKey} id={id} isEdit={isEdit} data={data} />
}

function FoodFormContent({ id, isEdit, data }) {
  const navigate = useNavigate()
  const categories = data?.categories || []

  const [form, setForm] = useState(() =>
    isEdit && data?.food
      ? foodToForm(data.food)
      : { ...EMPTY_FORM, categoryId: categories[0]?.id || '' }
  )
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [submitSuccess, setSubmitSuccess] = useState('')
  const [imgError, setImgError] = useState(false)

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
    setSubmitError('')
    setSubmitSuccess('')
    if (field === 'imageUrl') setImgError(false)
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitError('')
    setSubmitSuccess('')

    const validationErrors = validateForm(form)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    const payload = buildPayload(form)
    setSubmitting(true)

    try {
      const saved = isEdit
        ? await api.patch(`/foods/${encodeURIComponent(id)}`, payload)
        : await api.post('/foods', payload)

      const targetId = saved?.id || id
      if (targetId) {
        navigate(`/foods/${encodeURIComponent(targetId)}`)
      } else {
        navigate('/foods')
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setSubmitError(err.message || "Saqlashda xatolik yuz berdi")
      } else {
        // Backend hali ishga tushirilmagan bo'lsa, demo rejimda tekshirilganini bildiramiz
        setSubmitSuccess(
          isEdit
            ? `"${payload.name}" (${formatCurrency(payload.price)}) o'zgarishlari tekshirildi. Backend ulanganda bazada saqlanadi.`
            : `"${payload.name}" (${formatCurrency(payload.price)}) yaratishga tayyor. Backend ulanganda bazaga qo'shiladi.`
        )
      }
    } finally {
      setSubmitting(false)
    }
  }


  const selectClass = (hasError) =>
    `w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#464255] transition focus:outline-none focus:ring-2 dark:bg-slate-900/70 dark:text-slate-100 ${
      hasError
        ? 'border-[#FF5B5B] focus:border-[#FF5B5B] focus:ring-[#FF5B5B]/20'
        : 'border-slate-200 focus:border-[#00B074] focus:ring-[#00B074]/20 dark:border-slate-700'
    }`

  const textareaClass = (hasError) =>
    `w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#464255] placeholder-[#A3A3A3] transition focus:outline-none focus:ring-2 dark:bg-slate-900/70 dark:text-slate-100 dark:placeholder-slate-500 ${
      hasError
        ? 'border-[#FF5B5B] focus:border-[#FF5B5B] focus:ring-[#FF5B5B]/20'
        : 'border-slate-200 focus:border-[#00B074] focus:ring-[#00B074]/20 dark:border-slate-700'
    }`

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {/* Yuqori sarlavha va tugmalar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <Link to={isEdit ? `/foods/${encodeURIComponent(id)}` : '/foods'}>
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4" />
              Orqaga
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-bold text-[#464255] dark:text-slate-100 sm:text-2xl">
              {isEdit ? `Taomni tahrirlash #${id}` : "Yangi taom qo'shish"}
            </h1>
            <p className="text-xs text-[#A3A3A3] dark:text-slate-400">
              {isEdit
                ? "Mavjud taom ma'lumotlarini yangilang"
                : "Menyuga yangi taom qo'shish uchun formani to'ldiring"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {data?.isDemo && <StatusBadge label="Demo rejim" tone="warning" />}
          <StatusBadge
            label={form.isAvailable ? 'Sotuvda bor' : 'Mavjud emas'}
            tone={form.isAvailable ? 'success' : 'danger'}
          />
        </div>
      </div>

      {/* Xato yoki muvaffaqiyat xabari */}
      {submitError && (
        <div
          role="alert"
          className="rounded-xl border border-[#FF5B5B]/30 bg-[#FF5B5B]/10 px-4 py-3 text-sm font-medium text-[#FF5B5B]"
        >
          {submitError}
        </div>
      )}

      {submitSuccess && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#00B074]/30 bg-[#00B074]/10 px-4 py-3 text-sm text-[#00B074]"
        >
          <span className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {submitSuccess}
          </span>
          <Link to={isEdit ? `/foods/${encodeURIComponent(id)}` : '/foods'}>
            <Button variant="secondary" size="sm">
              {isEdit ? 'Taomni ko‘rish' : "Ro'yxatga qaytish"}
            </Button>
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Chap ustun: asosiy ma'lumot + tarkib + ozuqa */}
        <div className="space-y-5 lg:col-span-2">
          {/* Asosiy ma'lumotlar */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Asosiy ma'lumotlar</CardTitle>
                <CardDescription>
                  Taom nomi, turkumi, narxi va qisqacha tavsifi
                </CardDescription>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00B074]/12 text-[#00B074]">
                <Utensils className="h-5 w-5" />
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field
                  label="Taom nomi *"
                  name="name"
                  placeholder="Masalan: Toshkentcha Osh"
                  value={form.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  error={errors.name}
                />

                <Field
                  label="Turkum *"
                  name="categoryId"
                  error={errors.categoryId}
                >
                  <select
                    id="categoryId"
                    name="categoryId"
                    value={form.categoryId}
                    onChange={(e) => handleChange('categoryId', e.target.value)}
                    className={selectClass(Boolean(errors.categoryId))}
                  >
                    <option value="">Turkumni tanlang</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                        {cat.group === 'drink' ? ' (ichimlik)' : ''}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Field
                  label="Narxi (so'm) *"
                  name="price"
                  type="number"
                  min="1"
                  step="1"
                  inputMode="numeric"
                  placeholder="45000"
                  value={form.price}
                  onChange={(e) => handleChange('price', e.target.value)}
                  error={errors.price}
                  hint={
                    form.price && Number.isInteger(Number(form.price)) && Number(form.price) > 0
                      ? formatCurrency(form.price)
                      : "Butun son kiriting"
                  }
                />

                <Field
                  label="Porsiya soni"
                  name="servings"
                  type="number"
                  min="1"
                  step="1"
                  inputMode="numeric"
                  icon={Users}
                  value={form.servings}
                  onChange={(e) => handleChange('servings', e.target.value)}
                  error={errors.servings}
                />

                <Field
                  label="Tayyorlash (daqiqa)"
                  name="cookMinutes"
                  type="number"
                  min="1"
                  step="1"
                  inputMode="numeric"
                  icon={Clock}
                  value={form.cookMinutes}
                  onChange={(e) => handleChange('cookMinutes', e.target.value)}
                  error={errors.cookMinutes}
                />
              </div>

              <Field
                label="Tavsif"
                name="description"
                error={errors.description}
                hint="Taom ta'mi va tayyorlanishi haqida qisqacha ma'lumot"
              >
                <textarea
                  id="description"
                  name="description"
                  rows={3}
                  placeholder="Taom haqida qisqacha yozing..."
                  value={form.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  className={textareaClass(Boolean(errors.description))}
                />
              </Field>
            </CardContent>
          </Card>

          {/* Tarkibi */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Tarkibi</CardTitle>
                <CardDescription>
                  Har bir mahsulotni yangi qatordan yozing
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent>
              <Field
                label="Mahsulotlar ro'yxati"
                name="ingredientsText"
                hint="Masalan: Devzira guruch (150 g)"
              >
                <textarea
                  id="ingredientsText"
                  name="ingredientsText"
                  rows={5}
                  placeholder={"Devzira guruch (150 g)\nMol go'shti (120 g)\nSariq sabzi (100 g)"}
                  value={form.ingredientsText}
                  onChange={(e) => handleChange('ingredientsText', e.target.value)}
                  className={textareaClass(false)}
                />
              </Field>
            </CardContent>
          </Card>

          {/* Ozuqa qiymati */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Ozuqa qiymati</CardTitle>
                <CardDescription>1 porsiya uchun qiymatlar (ixtiyoriy)</CardDescription>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF5B5B]/12 text-[#FF5B5B]">
                <Flame className="h-5 w-5" />
              </div>
            </CardHeader>

            <CardContent>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <Field
                  label="Kaloriya (kkal)"
                  name="calories"
                  type="number"
                  min="0"
                  placeholder="620"
                  value={form.calories}
                  onChange={(e) => handleChange('calories', e.target.value)}
                  error={errors.calories}
                />
                <Field
                  label="Oqsil (g)"
                  name="protein"
                  type="number"
                  min="0"
                  placeholder="28"
                  value={form.protein}
                  onChange={(e) => handleChange('protein', e.target.value)}
                  error={errors.protein}
                />
                <Field
                  label="Uglevod (g)"
                  name="carbs"
                  type="number"
                  min="0"
                  placeholder="74"
                  value={form.carbs}
                  onChange={(e) => handleChange('carbs', e.target.value)}
                  error={errors.carbs}
                />
                <Field
                  label="Yog' (g)"
                  name="fat"
                  type="number"
                  min="0"
                  placeholder="22"
                  value={form.fat}
                  onChange={(e) => handleChange('fat', e.target.value)}
                  error={errors.fat}
                />
                <Field
                  label="Kletchatka (g)"
                  name="fiber"
                  type="number"
                  min="0"
                  placeholder="5"
                  value={form.fiber}
                  onChange={(e) => handleChange('fiber', e.target.value)}
                  error={errors.fiber}
                />
                <Field
                  label="Shakar (g)"
                  name="sugar"
                  type="number"
                  min="0"
                  placeholder="4"
                  value={form.sugar}
                  onChange={(e) => handleChange('sugar', e.target.value)}
                  error={errors.sugar}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* O'ng ustun: rasm va holat */}
        <div className="space-y-5">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Taom rasmi</CardTitle>
                <CardDescription>Havola orqali ko'rinish</CardDescription>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="flex h-48 w-full items-center justify-center overflow-hidden rounded-2xl border border-dashed border-slate-200 bg-[#F3F2F7] dark:border-slate-700 dark:bg-slate-900/50">
                {form.imageUrl.trim() && !imgError ? (
                  <img
                    src={form.imageUrl.trim()}
                    alt={form.name || 'Taom rasmi'}
                    onError={() => setImgError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 px-4 text-center text-[#A3A3A3]">
                    <ImageIcon className="h-8 w-8" />
                    <span className="text-xs">
                      {imgError
                        ? 'Rasm yuklanmadi, havolani tekshiring'
                        : "Rasm havolasini kiriting"}
                    </span>
                  </div>
                )}
              </div>

              <Field
                label="Rasm havolasi (URL)"
                name="imageUrl"
                type="url"
                placeholder="https://example.com/taom.jpg"
                value={form.imageUrl}
                onChange={(e) => handleChange('imageUrl', e.target.value)}
                error={errors.imageUrl}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Holati</CardTitle>
                <CardDescription>Mijozlarga ko'rinishi</CardDescription>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl bg-[#F3F2F7]/70 p-3.5 dark:bg-slate-700/40">
                <div>
                  <p className="text-sm font-semibold text-[#464255] dark:text-slate-100">
                    Sotuvda mavjud
                  </p>
                  <p className="text-xs text-[#A3A3A3] dark:text-slate-400">
                    O'chirilsa menyuda vaqtincha yashiriladi
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={form.isAvailable}
                  onChange={(e) => handleChange('isAvailable', e.target.checked)}
                  className="h-5 w-5 rounded accent-[#00B074]"
                />
              </label>

              <div className="flex flex-col gap-2.5 pt-1">
                <Button type="submit" loading={submitting} className="w-full">
                  <Save className="h-4 w-4" />
                  {isEdit ? "O'zgarishlarni saqlash" : "Taomni qo'shish"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  disabled={submitting}
                  onClick={() =>
                    navigate(isEdit ? `/foods/${encodeURIComponent(id)}` : '/foods')
                  }
                >
                  Bekor qilish
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  )
}