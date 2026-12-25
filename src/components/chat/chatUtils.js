import fallbackChats from '../../data/chats.json'
import mockAuth from '../../data/mockAuth.json'

const STAFF_META = {
  1: {
    department: 'Rahbariyat',
    shift: 'Erkin grafik',
    status: 'away',
    lastSeen: '12 daq oldin faol',
    location: 'Bosh ofis · 3-qavat',
    avatarColor: ['#00B074', '#0D9488'],
  },
  2: {
    department: 'Boshqaruv',
    shift: '09:00 – 18:00',
    status: 'online',
    lastSeen: 'Onlayn',
    location: 'Asosiy filial · Boshqaruv xonasi',
    avatarColor: ['#2D9CDB', '#1D4ED8'],
  },
  3: {
    department: "Mijozlar bo'limi",
    shift: '09:00 – 18:00',
    status: 'online',
    lastSeen: 'Onlayn',
    location: 'Call-markaz · 2-stol',
    avatarColor: ['#EC4899', '#DB2777'],
  },
  4: {
    department: 'Oshxona',
    shift: '09:00 – 18:00',
    status: 'online',
    lastSeen: 'Onlayn',
    location: 'Asosiy oshxona · Issiq sex',
    avatarColor: ['#F59E0B', '#EA580C'],
  },
  5: {
    department: 'Yetkazish xizmati',
    shift: '11:00 – 21:00',
    status: 'online',
    lastSeen: 'Onlayn',
    location: "Yo'lda · Shayxontohur",
    avatarColor: ['#7C3AED', '#6366F1'],
  },
}

// Xodimlar ro'yxati mockAuth.json bilan sinxron (parolsiz)
export const STAFF_DIRECTORY = (mockAuth.users || []).map((u) => {
  const meta = STAFF_META[u.id] || {}
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    roleKey: u.role?.key || 'staff',
    role: u.role?.name || 'Xodim',
    department: meta.department || 'Umumiy',
    shift: meta.shift || '09:00 – 18:00',
    status: meta.status || (u.isActive ? 'online' : 'offline'),
    lastSeen: meta.lastSeen || (u.isActive ? 'Onlayn' : 'Oflayn'),
    location: meta.location || 'Toshkent filiali',
    avatarColor: meta.avatarColor || ['#00B074', '#0D9488'],
  }
})

export function getStaffById(id) {
  return STAFF_DIRECTORY.find((s) => s.id === id) || null
}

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

export const STAFF_QUICK_REPLIES = [
  'Qabul qildim! Hozir bajaramiz. ✅',
  'Oshxonada tayyor, olib ketish mumkin! 👨‍🍳',
  "5 daqiqada yetib boraman. 🛵",
  "Smena topshirishga hammasi tayyor.",
  'Rahmat, juda tez hal qildingiz! 🙌',
  'Yaxshi, bu haqda rahbariyatga xabar beraman.',
]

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
    label: 'Ish va oshxona',
    emojis: ['👨‍🍳', '🛵', '📦', '🍔', '🍜', '🥗', '⏰', '📋', '📍', '⭐', '🚀', '💬'],
  },
  {
    label: 'Jamoa',
    emojis: ['👋', '🙌', '💯', '🤝', '✨', '📞', '🧾', '💳', '🏆', '☕', '👏', '💪'],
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

export const STORAGE_KEY = 'sedap_admin_chat_v2'

export function hydrateConversations(rawList = fallbackChats) {
  const now = Date.now()
  return rawList.map((conv) => ({
    ...conv,
    type: conv.type || (conv.category === 'group' ? 'group' : 'direct'),
    category: conv.category || (conv.isStaff ? 'staff' : 'customer'),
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
  switch (role) {
    case 'Egasi':
      return 'bg-[#00B074]/15 text-[#009662] dark:bg-[#00B074]/25 dark:text-emerald-300'
    case 'Menejer':
      return 'bg-[#2D9CDB]/15 text-[#1D7BB5] dark:bg-[#2D9CDB]/25 dark:text-sky-300'
    case 'Operator':
      return 'bg-pink-500/12 text-pink-600 dark:bg-pink-500/20 dark:text-pink-300'
    case 'Oshpaz':
      return 'bg-amber-500/15 text-amber-700 dark:bg-amber-500/25 dark:text-amber-300'
    case 'Kuryer':
      return 'bg-violet-500/12 text-violet-600 dark:bg-violet-500/20 dark:text-violet-300'
    case 'Guruh':
      return 'bg-teal-500/15 text-teal-700 dark:bg-teal-500/25 dark:text-teal-300'
    case 'VIP':
      return 'bg-cyan-500/15 text-cyan-700 dark:bg-cyan-500/25 dark:text-cyan-300'
    default:
      return 'bg-[#00B074]/12 text-[#00B074] dark:bg-[#00B074]/20'
  }
}

export function generateSmartReply(conversation, sentText, activeSenderId) {
  const lower = sentText.toLowerCase()

  if (conversation.type === 'group') {
    const candidates = (conversation.memberIds || [])
      .filter((id) => id !== activeSenderId)
      .map(getStaffById)
      .filter(Boolean)

    const responder =
      (lower.includes('oshxona') || lower.includes('burger') || lower.includes('taom')
        ? candidates.find((s) => s.role === 'Oshpaz')
        : null) ||
      (lower.includes('kuryer') || lower.includes("yo'l") || lower.includes('yetkaz')
        ? candidates.find((s) => s.role === 'Kuryer')
        : null) ||
      (lower.includes('mijoz') || lower.includes('promo') || lower.includes('buyurtma')
        ? candidates.find((s) => s.role === 'Operator')
        : null) ||
      candidates[Math.floor(Math.random() * candidates.length)] ||
      STAFF_DIRECTORY.find((s) => s.id !== activeSenderId) ||
      STAFF_DIRECTORY[0]

    let text = 'Qabul qildim, rahmat! Hozir shug‘ullanaman. 👍'
    if (responder.role === 'Oshpaz') {
      text = "Tushunarli! Oshxonada darhol tayyorlab qo'yamiz. 👨‍🍳"
    } else if (responder.role === 'Kuryer') {
      text = "Qabul qildim! Hozir harakatlanyapman. 🛵"
    } else if (responder.role === 'Operator') {
      text = "Yaxshi, mijozga ham darhol xabar berib qo'yaman! ✅"
    } else if (responder.role === 'Egasi') {
      text = 'Zo‘r ish, jamoa! Shunday davom eting. 💚'
    } else if (responder.role === 'Menejer') {
      text = 'Rahmat, nazoratga oldim. Yangilik bo‘lsa yozaman. 👌'
    }

    return {
      text,
      senderId: responder.id,
      senderName: responder.name,
      senderRole: responder.role,
      senderColor: responder.avatarColor,
    }
  }

  if (conversation.isStaff) {
    let text = "Tushunarli! Rahmat, hozir ko'rib chiqaman. 👍"
    if (conversation.role === 'Oshpaz') {
      text = "Xo'p bo'ladi! Oshxonada nazoratga oldim. 👨‍🍳"
    } else if (conversation.role === 'Kuryer') {
      text = "Qabul qildim! Yetkazib bo'lishim bilan yozaman. 🛵"
    } else if (conversation.role === 'Operator') {
      text = "Yaxshi, mijoz bilan bog'lanib xabar beraman. ✅"
    } else if (conversation.role === 'Egasi') {
      text = 'Rahmat, zo‘r xabar! Davom eting. 💚'
    }
    return {
      text,
      senderId: conversation.staffId,
      senderName: conversation.name,
      senderRole: conversation.role,
      senderColor: conversation.avatarColor,
    }
  }

  if (lower.includes('qaytar') || lower.includes('bekor')) {
    return {
      text: "Tushunarli, tezkor yordamingiz uchun katta rahmat! 🙏",
      senderName: conversation.name,
      senderRole: conversation.role,
      senderColor: conversation.avatarColor,
    }
  }
  if (lower.includes("yo'l") || lower.includes('daqiqa') || lower.includes('kuryer')) {
    return {
      text: "Ajoyib, xabar berganingiz uchun rahmat! Telefonim yonimda. 😊",
      senderName: conversation.name,
      senderRole: conversation.role,
      senderColor: conversation.avatarColor,
    }
  }

  return {
    text: "Zo'r, tezkor javob uchun rahmat! 🙌",
    senderName: conversation.name,
    senderRole: conversation.role,
    senderColor: conversation.avatarColor,
  }
}
