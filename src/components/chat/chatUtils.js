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
    kind: 'staff',
    isStaff: true,
    isVendor: false,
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

// Sotuvchilar (mahsulot yetkazib beruvchilar) ro'yxati
export const VENDORS_DIRECTORY = [
  {
    id: 101,
    kind: 'vendor',
    isStaff: false,
    isVendor: true,
    name: 'Akmal Agro Market',
    email: 'zakaz@akmalagro.uz',
    phone: '+998 90 555 12 34',
    roleKey: 'vendor',
    role: 'Sotuvchi',
    department: "Sabzavot va ko'katlar",
    shift: '06:00 – 19:00',
    status: 'online',
    lastSeen: 'Onlayn',
    location: "Qo'yliq ulgurji bozori, B-12 pavilon",
    rating: 4.9,
    totalOrders: 124,
    avatarColor: ['#16A34A', '#15803D'],
  },
  {
    id: 102,
    kind: 'vendor',
    isStaff: false,
    isVendor: true,
    name: 'Fresh Meat Uz',
    email: 'orders@freshmeat.uz',
    phone: '+998 93 777 45 60',
    roleKey: 'vendor',
    role: 'Sotuvchi',
    department: "Go'sht va parranda",
    shift: '07:00 – 18:00',
    status: 'online',
    lastSeen: 'Onlayn',
    location: 'Sergeli sovutkich ombori, 4-bino',
    rating: 4.8,
    totalOrders: 98,
    avatarColor: ['#DC2626', '#B91C1C'],
  },
  {
    id: 103,
    kind: 'vendor',
    isStaff: false,
    isVendor: true,
    name: 'Baraka Bakery',
    email: 'b2b@barakabakery.uz',
    phone: '+998 97 333 88 15',
    roleKey: 'vendor',
    role: 'Sotuvchi',
    department: 'Non va bulochkalar',
    shift: '05:00 – 16:00',
    status: 'away',
    lastSeen: '18 daq oldin faol',
    location: 'Chilonzor 17, Nonvoyxona #2',
    rating: 5.0,
    totalOrders: 210,
    avatarColor: ['#D97706', '#B45309'],
  },
  {
    id: 104,
    kind: 'vendor',
    isStaff: false,
    isVendor: true,
    name: 'Osiyo Spice & Sous',
    email: 'sales@osiyospice.uz',
    phone: '+998 91 222 64 90',
    roleKey: 'vendor',
    role: 'Sotuvchi',
    department: 'Souslar va ziravorlar',
    shift: '09:00 – 19:00',
    status: 'online',
    lastSeen: 'Onlayn',
    location: 'Yunusobod, Mega Planet yonida',
    rating: 4.7,
    totalOrders: 56,
    avatarColor: ['#0891B2', '#0E7490'],
  },
]

export const ALL_PARTICIPANTS = [...STAFF_DIRECTORY, ...VENDORS_DIRECTORY]

export function getParticipantById(id) {
  return ALL_PARTICIPANTS.find((p) => p.id === id) || null
}

const svgToDataUrl = (svg) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`

const escapeXml = (str) =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

export function createBannerArt(title, subtitle, tag, c1, c2, emoji) {
  const safeTitle = escapeXml(title)
  const safeSubtitle = escapeXml(subtitle)
  const safeTag = escapeXml(tag)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="560" height="320" viewBox="0 0 560 320">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}" />
        <stop offset="100%" stop-color="${c2}" />
      </linearGradient>
    </defs>
    <rect width="560" height="320" rx="24" fill="url(#bg)" />
    <circle cx="465" cy="70" r="110" fill="rgba(255,255,255,0.12)" />
    <circle cx="95" cy="275" r="120" fill="rgba(255,255,255,0.08)" />
    <rect x="28" y="24" width="128" height="32" rx="16" fill="rgba(255,255,255,0.22)" />
    <text x="92" y="45" text-anchor="middle" fill="#FFFFFF" font-family="Barlow, Segoe UI, sans-serif" font-size="13" font-weight="700" letter-spacing="0.5">${safeTag}</text>
    <circle cx="280" cy="128" r="68" fill="rgba(255,255,255,0.18)" />
    <text x="280" y="152" text-anchor="middle" font-size="68" font-family="Segoe UI Emoji, Apple Color Emoji, sans-serif">${emoji}</text>
    <rect x="24" y="218" width="512" height="78" rx="16" fill="rgba(15,23,42,0.48)" />
    <text x="46" y="252" fill="#FFFFFF" font-family="Barlow, Segoe UI, sans-serif" font-size="22" font-weight="700">${safeTitle}</text>
    <text x="46" y="278" fill="rgba(255,255,255,0.9)" font-family="Barlow, Segoe UI, sans-serif" font-size="14" font-weight="500">${safeSubtitle}</text>
  </svg>`
  return svgToDataUrl(svg)
}

export const DISH_IMAGES = {
  burger: createBannerArt(
    'Trüfel Wagyu Burger',
    '#ORD-8421 · Oshxonada tekshirildi va qadoqlandi',
    'TAYYOR',
    '#00B074',
    '#047857',
    '🍔'
  ),
  produce: createBannerArt(
    'Yangi sabzavotlar partiyasi',
    '#SUP-411 · Pomidor, avokado va ko‘katlar',
    "TA'MINOT",
    '#16A34A',
    '#15803D',
    '🥬'
  ),
  bakery: createBannerArt(
    'Briosh burger bulochkalar',
    '#SUP-405 · 60 dona issiq holda yetkazildi',
    'TOPSHIRILDI',
    '#D97706',
    '#92400E',
    '🥐'
  ),
}

export const STAFF_QUICK_REPLIES = [
  'Qabul qildim! Hozir bajaramiz. ✅',
  'Oshxonada tayyor, olib ketish mumkin! 👨‍🍳',
  '5 daqiqada yetib boraman. 🛵',
  'Smena topshirishga hammasi tayyor.',
  'Rahmat, juda tez hal qildingiz! 🙌',
]

export const VENDOR_QUICK_REPLIES = [
  'Narx va mavjudlikni tasdiqlab yuboring, iltimos.',
  'Ertaga 08:00 gacha yetkazib bera olasizmi?',
  'Nakladnoy va hisob-fakturani ham yuboring. 🧾',
  'Yangi partiya sifati zo‘r ekan, rahmat! 🤝',
  'Qabul qildim, to‘lov bugun o‘tkaziladi. ✅',
]

export const EMOJI_GROUPS = [
  {
    label: 'Ommabop',
    emojis: ['👍', '❤️', '😂', '😮', '😢', '🎉', '💚', '🙏', '🔥', '✅', '👌', '😊'],
  },
  {
    label: "Ta'minot va oshxona",
    emojis: ['👨‍🍳', '🛵', '📦', '🍔', '🥬', '🥩', '🥐', '⏰', '📋', '🧾', '🚚', '⭐'],
  },
  {
    label: 'Jamoa',
    emojis: ['👋', '🙌', '💯', '🤝', '✨', '📞', '💳', '🏆', '☕', '👏', '💪', '💬'],
  },
]

export const REACTION_CHOICES = ['👍', '❤️', '😂', '😮', '🎉', '🙏']

export const ORDER_STATUS_OPTIONS = [
  { value: 'COOKING', label: 'Tayyorlanmoqda' },
  { value: 'ON_DELIVERY', label: "Yo'lda" },
  { value: 'DELIVERED', label: 'Yetkazildi' },
  { value: 'CANCELED', label: 'Bekor qilindi' },
]

export const ORDER_STEPS = [
  { key: 'COOKING', label: 'Buyurtma' },
  { key: 'ON_DELIVERY', label: "Yo'lda" },
  { key: 'DELIVERED', label: 'Qabul qilindi' },
]

export const STORAGE_KEY = 'sedap_admin_chat_v3'

export function hydrateConversations(rawList = fallbackChats) {
  const now = Date.now()
  return rawList.map((conv) => ({
    ...conv,
    type: conv.type || (conv.category === 'group' ? 'group' : 'direct'),
    category:
      conv.category ||
      (conv.isVendor ? 'vendor' : conv.isStaff ? 'staff' : 'group'),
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
      return 'bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
    case 'Menejer':
      return 'bg-sky-500/15 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300'
    case 'Operator':
      return 'bg-pink-500/15 text-pink-700 dark:bg-pink-500/20 dark:text-pink-300'
    case 'Oshpaz':
      return 'bg-amber-500/15 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300'
    case 'Kuryer':
      return 'bg-violet-500/15 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300'
    case 'Sotuvchi':
      return 'bg-orange-500/15 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300'
    case 'Guruh':
      return 'bg-teal-500/15 text-teal-700 dark:bg-teal-500/20 dark:text-teal-300'
    default:
      return 'bg-slate-500/12 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
  }
}

export function generateSmartReply(conversation, sentText, activeSenderId) {
  const lower = sentText.toLowerCase()
  const senderIsVendor = getParticipantById(activeSenderId)?.isVendor

  if (conversation.type === 'group') {
    const candidates = (conversation.memberIds || [])
      .filter((id) => id !== activeSenderId)
      .map(getParticipantById)
      .filter(Boolean)

    const responder =
      (senderIsVendor
        ? candidates.find((p) => p.role === 'Menejer' || p.role === 'Oshpaz')
        : null) ||
      (lower.includes('go‘sht') || lower.includes("go'sht")
        ? candidates.find((p) => p.id === 102)
        : null) ||
      (lower.includes('bulochka') || lower.includes('non')
        ? candidates.find((p) => p.id === 103)
        : null) ||
      (lower.includes('pomidor') || lower.includes('avokado') || lower.includes('sabzavot')
        ? candidates.find((p) => p.id === 101)
        : null) ||
      (lower.includes('oshxona') || lower.includes('burger')
        ? candidates.find((p) => p.role === 'Oshpaz')
        : null) ||
      (lower.includes('kuryer') || lower.includes("yo'l")
        ? candidates.find((p) => p.role === 'Kuryer')
        : null) ||
      candidates[Math.floor(Math.random() * candidates.length)] ||
      STAFF_DIRECTORY.find((p) => p.id !== activeSenderId) ||
      STAFF_DIRECTORY[0]

    let text = 'Qabul qildim, rahmat! Hozir shug‘ullanaman. 👍'
    if (responder.isVendor) {
      text =
        'Buyurtmani qabul qildik! Sifatli qilib belgilangan vaqtda yetkazamiz. 🤝'
    } else if (responder.role === 'Oshpaz') {
      text = "Tushunarli! Oshxonada darhol tayyorlab qo'yamiz. 👨‍🍳"
    } else if (responder.role === 'Kuryer') {
      text = "Qabul qildim! Hozir yo'ldaman. 🛵"
    } else if (responder.role === 'Operator') {
      text = "Yaxshi, darhol mijoz va jamoaga xabar beraman! ✅"
    } else if (responder.role === 'Menejer') {
      text = 'Rahmat, nazoratga oldim. Hisob-fakturani tasdiqlaymiz. 👌'
    } else if (responder.role === 'Egasi') {
      text = 'Barakalla jamoa! Hamkorlik uchun rahmat. 💚'
    }

    return {
      text,
      senderId: responder.id,
      senderName: responder.name,
      senderRole: responder.role,
      senderColor: responder.avatarColor,
    }
  }

  // Direct chat: if user is replying AS the vendor to a staff member, reply as Dilshod (Menejer)
  if (conversation.isVendor && senderIsVendor) {
    const manager = getParticipantById(2) || STAFF_DIRECTORY[0]
    return {
      text: 'Rahmat! Buyurtmani tasdiqladik, qabul qilishga tayyormiz. ✅',
      senderId: manager.id,
      senderName: manager.name,
      senderRole: manager.role,
      senderColor: manager.avatarColor,
    }
  }

  if (conversation.isVendor) {
    const text = lower.includes('narx') || lower.includes('nakladnoy')
      ? 'Hozir yangilangan narx va nakladnoyni tayyorlab yuboraman! 🧾'
      : 'Albatta! Belgilangan vaqtda yangi mahsulotni yetkazamiz. 🚚'
    return {
      text,
      senderId: conversation.staffId,
      senderName: conversation.name,
      senderRole: conversation.role,
      senderColor: conversation.avatarColor,
    }
  }

  if (conversation.isStaff) {
    let text = "Tushunarli! Rahmat, hozir ko'rib chiqaman. 👍"
    if (conversation.role === 'Oshpaz') {
      text = "Xo'p bo'ladi! Oshxonada nazoratga oldim. 👨‍🍳"
    } else if (conversation.role === 'Kuryer') {
      text = "Qabul qildim! Yetkazib bo'lishim bilan yozaman. 🛵"
    } else if (conversation.role === 'Operator') {
      text = "Yaxshi, bog'lanib xabar beraman. ✅"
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

  return {
    text: "Zo'r, tezkor javob uchun rahmat! 🙌",
    senderName: conversation.name,
    senderRole: conversation.role,
    senderColor: conversation.avatarColor,
  }
}
