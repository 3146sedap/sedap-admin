import fallbackFoodsData from '../data/foods.json'

const STORAGE_KEY = 'sedap_demo_foods_v2'

function getCategories() {
  return Array.isArray(fallbackFoodsData.categories)
    ? fallbackFoodsData.categories
    : []
}

function getDefaultFoods() {
  return Array.isArray(fallbackFoodsData.foods)
    ? fallbackFoodsData.foods.map((food) => ({ ...food }))
    : []
}

export function getDemoFoodsData() {
  const categories = getCategories()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length >= 0) {
        return { foods: parsed, categories }
      }
    }
  } catch {
    // ignore corrupted localStorage and fall back to JSON
  }
  return { foods: getDefaultFoods(), categories }
}

export function saveDemoFoods(foods) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(foods))
  } catch {
    // ignore quota errors
  }
}

export function getDemoFoodById(id) {
  const { foods } = getDemoFoodsData()
  return foods.find((f) => String(f.id) === String(id)) || null
}

export function addDemoFood(payload) {
  const { foods, categories } = getDemoFoodsData()
  const category =
    categories.find((c) => String(c.id) === String(payload.categoryId)) ||
    null

  const newFood = {
    id: `food-${Date.now()}`,
    name: String(payload.name || '').trim(),
    description: String(payload.description || '').trim(),
    categoryId: payload.categoryId || category?.id || '',
    category: category ? { ...category } : null,
    price: Number(payload.price) || 0,
    imageUrl: String(payload.imageUrl || '').trim(),
    servings: Math.max(1, Number(payload.servings) || 1),
    cookMinutes: Math.max(1, Number(payload.cookMinutes) || 15),
    isAvailable: payload.isAvailable !== false,
    ingredients: Array.isArray(payload.ingredients) ? payload.ingredients : [],
    nutrition: {
      calories: Number(payload.nutrition?.calories) || 0,
      protein: Number(payload.nutrition?.protein) || 0,
      carbs: Number(payload.nutrition?.carbs) || 0,
      fat: Number(payload.nutrition?.fat) || 0,
      fiber: Number(payload.nutrition?.fiber) || 0,
      sugar: Number(payload.nutrition?.sugar) || 0,
    },
    createdAt: new Date().toISOString(),
    revenueStats: {
      totalOrders: 0,
      totalRevenue: 0,
      avgRating: 0,
      weekly: [],
    },
  }

  const next = [newFood, ...foods]
  saveDemoFoods(next)
  return newFood
}

export function updateDemoFood(id, payload) {
  const { foods, categories } = getDemoFoodsData()
  const category =
    categories.find((c) => String(c.id) === String(payload.categoryId)) ||
    null

  let updatedItem = null
  const next = foods.map((item) => {
    if (String(item.id) !== String(id)) return item
    updatedItem = {
      ...item,
      ...payload,
      name: String(payload.name ?? item.name).trim(),
      description: String(payload.description ?? item.description).trim(),
      categoryId: payload.categoryId ?? item.categoryId,
      category: category ? { ...category } : item.category,
      price: Number(payload.price ?? item.price) || 0,
      imageUrl: String(payload.imageUrl ?? item.imageUrl).trim(),
      servings: Math.max(1, Number(payload.servings ?? item.servings) || 1),
      cookMinutes: Math.max(
        1,
        Number(payload.cookMinutes ?? item.cookMinutes) || 15
      ),
      isAvailable:
        typeof payload.isAvailable === 'boolean'
          ? payload.isAvailable
          : item.isAvailable,
      ingredients: Array.isArray(payload.ingredients)
        ? payload.ingredients
        : item.ingredients || [],
      nutrition: payload.nutrition
        ? { ...(item.nutrition || {}), ...payload.nutrition }
        : item.nutrition,
    }
    return updatedItem
  })

  if (updatedItem) {
    saveDemoFoods(next)
  }
  return updatedItem
}
