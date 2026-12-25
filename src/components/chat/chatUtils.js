import fallbackChats from '../../data/chats.json'

const svgToDataUrl = (svg) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`

const escapeXml = (str) =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

export function createFoodArt(title, subtitle, c1, c2, emoji) {
  const safeTitle = escapeXml(title)
  const safeSubtitle = escapeXml(subtitle)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="320" viewBox="0 0 520 320">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}" />
        <stop offset="100%" stop-color="${c2}" />
      </linearGradient>
    </defs>
    <rect width="520" height="320" rx="22" fill="url(#g)" />
    <circle cx="430" cy="70" r="95" fill="rgba(255,255,255,0.14)" />
    <circle cx="90" cy="280" r="110" fill="rgba(255,255,255,0.1)" />
    <circle cx="260" cy="130" r="74" fill="rgba(255,255,255,0.22)" />
    <text x="260" y="154" text-anchor="middle" font-size="76" font-family="Segoe UI Emoji, Apple Color Emoji, sans-serif">${emoji}</text>
    <rect x="24" y="220" width="472" height="74" rx="16" fill="rgba(15,23,42,0.45)" />
    <text x="46" y="253" fill="#FFFFFF" font-family="Barlow, Segoe UI, sans-serif" font-size="22" font-weight="700">${safeTitle}</text>
    <text x="46" y="278" fill="rgba(255,255,255,0.9)" font-family="Barlow, Segoe UI, sans-serif" font-size="14" font-weight="500">${safeSubtitle}</text>
  </svg>`
  return svgToDataUrl(svg)
}

export const DISH_IMAGES = {
  burger: createFoodArt(
    'Trüfel Wagyu Burger',
    '#ORD-8421 · Oshxonada tekshirildi va qadoqlandi',
    '#00B074',
    '#0F766E',
    '🍔'
  ),
  ramen: createFoodArt(
    'Achchiq Miso Ramen',
    '#ORD-8419 · Issiq holda termosumkada',
    '#F59E0B',
    '#D97706',
    '🍜'
  ),
  receipt: createFoodArt(
    "Yetkazish tasdig'i rasmi",
    'Resepshn stoliga topshirildi · 14:18',
    '#2D9CDB',
    '#1D4ED8',
    '📦'
  ),
  salad: createFoodArt(
    'Lososli Poke Bowl',
    'Sous alohida qadoqlangan',
    '#10B981',
    '#2563EB',
    '🥗'
  ),
}

export const QUICK_REPLIES = [
  "Buyurtmangiz hozir tayyorlanmoqda! 👨‍🍳",
  "Kuryer yo'lda — taxminan 10 daqiqada yetib boradi. 🛵",
  "Kechikish uchun uzr! Sovg'a sifatida ichimlik qo'shdik.",
  "To'lov kartangizga qaytarildi. ✅",
  "Sedap'dan buyurtma qilganingiz uchun rahmat! Yoqimli ishtaha. 💚",
  "Tushunarli! Darhol oshxona jamoasiga xabar beraman.",
]

export const EMOJI_GROUPS = [
  {
    label: 'Ommabop',
    emojis: ['👍', '❤️', '😂', '😮', '😢', '🎉', '💚', '🙏', '🔥', '✅', '👌', '😊'],
  },
  {
    label: 'Taom va yetkazish',
    emojis: ['🍔', '🍕', '🍜', '🍣', '🥗', '🍟', '🥤', '🍰', '👨‍🍳', '🛵', '📦', '⭐'],
  },
  {
    label: "Qo'llab-quvvatlash",
    emojis: ['👋', '🙌', '💯', '⏰', '📍', '💳', '🧾', '📞', '✨', '🚀', '💬', '🤝'],
  },
]

export const REACTION_CHOICES = ['👍', '❤️', '😂', '😮', '🎉', '🙏']

export const ORDER_STATUS_OPTIONS = [
  { value: 'COOKING', label: 'Tayyorlanmoqda' },
  { value: 'ON_DELIVERY', label: 'Yetkazilmoqda' },
  { value: 'DELIVERED', label: 'Yetkazildi' },
  { value: 'CANCELED', label: 'Bekor qilindi' },
]

export const ORDER_STEPS = [
  { key: 'COOKING', label: 'Tayyorlanmoqda' },
  { key: 'ON_DELIVERY', label: "Yo'lda" },
  { key: 'DELIVERED', label: 'Yetkazildi' },
]

export const STORAGE_KEY = 'sedap_admin_chat_v1'

export const NEW_CONTACT_SUGGESTIONS = [
  {
    name: 'Kamila Yusupova',
    role: 'Mijoz',
    phone: '+998 90 412 88 21',
    email: 'kamila.y@mail.uz',
    location: 'Chilonzor 9, Toshkent',
    orderId: '#ORD-8432',
    avatarColor: ['#EC4899', '#F43F5E'],
  },
  {
    name: 'Timur Alimov',
    role: 'Kuryer',
    phone: '+998 97 701 44 10',
    email: 'timur.courier@sedap.uz',
    location: 'Yunusobod filiali #2',
    orderId: '#ORD-8430',
    avatarColor: ['#2D9CDB', '#2563EB'],
  },
  {
    name: 'Nilufar Saidova',
    role: 'VIP',
    phone: '+998 91 555 01 94',
    email: 'nilufar.s@studio.uz',
    location: 'Mirobod tumani, 14-bino',
    orderId: '#ORD-8429',
    avatarColor: ['#7C3AED', '#4F46E5'],
  },
]

export function hydrateConversations(rawList = fallbackChats) {
  const now = Date.now()
  return rawList.map((conv) => ({
    ...conv,
    messages: (conv.messages || []).map((msg) => ({
      ...msg,
      timestamp:
        msg.timestamp ?? now - Number(msg.minutesAgo || 0) * 60 * 1000,
      imageUrl: msg.imageUrl || (msg.imageKey ? DISH_IMAGES[msg.imageKey] : undefined),
    })),
  }))
}

export function formatTime(ts) {
  return new Date(ts).toLocaleTimeString('uz-UZ', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}

export function formatListTime(ts) {
  const d = new Date(ts)
  const today = new Date()
  const yesterday = new Date()
  yesterday.setDate(today.getDate() - 1)

  if (d.toDateString() === today.toDateString()) {
    return formatTime(ts)
  }
  if (d.toDateString() === yesterday.toDateString()) {
    return 'Kecha'
  }
  return d.toLocaleDateString('uz-UZ', { month: 'short', day: 'numeric' })
}

export function formatDateDivider(ts) {
  const d = new Date(ts)
  const today = new Date()
  const yesterday = new Date()
  yesterday.setDate(today.getDate() - 1)

  if (d.toDateString() === today.toDateString()) {
    return 'Bugun'
  }
  if (d.toDateString() === yesterday.toDateString()) {
    return 'Kecha'
  }
  return d.toLocaleDateString('uz-UZ', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

export function getOrderTotal(order) {
  if (!order) return 0
  const subtotal = order.items.reduce(
    (sum, item) => sum + item.qty * item.price,
    0
  )
  return subtotal + (order.deliveryFee || 0)
}

export function getRoleBadgeClass(role) {
  if (role === 'Kuryer') {
    return 'bg-[#2D9CDB]/12 text-[#2D9CDB] dark:bg-[#2D9CDB]/20'
  }
  if (role === 'VIP') {
    return 'bg-violet-500/12 text-violet-600 dark:bg-violet-500/20 dark:text-violet-300'
  }
  return 'bg-[#00B074]/12 text-[#00B074] dark:bg-[#00B074]/20'
}

export function generateSmartReply(conversation, sentText) {
  const lower = sentText.toLowerCase()

  if (lower.includes('qaytar') || lower.includes('bekor')) {
    return "Tushunarli, tezkor yordamingiz uchun katta rahmat! 🙏"
  }
  if (
    lower.includes("yo'l") ||
    lower.includes('daqiqa') ||
    lower.includes('kuryer')
  ) {
    return conversation.role === 'Kuryer'
      ? "Qabul qildim! Hozir kirish eshigi yonidaman, topshirib xabar beraman."
      : "Ajoyib, xabar berganingiz uchun rahmat! Telefonim yonimda. 😊"
  }
  if (lower.includes('sous') || lower.includes('mayonez') || lower.includes('qo')) {
    return "Siz eng zo'risiz, qo'shib berganingiz uchun rahmat! 💚"
  }
  if (lower.includes('rahmat') || lower.includes('ishtaha')) {
    return "Katta rahmat! Har doim Sedap'dan buyurtma qilishni yaxshi ko'ramiz. ⭐"
  }

  if (conversation.role === 'Kuryer') {
    return "Tushunarli! Hozir yetkazish manziliga harakatlanyapman. 🛵"
  }

  const defaults = [
    "Zo'r, tezkor javob uchun rahmat! 🙌",
    "Tushunarli, yangilik uchun minnatdorman!",
    "Ajoyib — buyurtmamga e'tibor berganingiz uchun rahmat! 😊",
  ]
  return defaults[Math.floor(Math.random() * defaults.length)]
}
