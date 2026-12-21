export function formatCurrency(amount) {
  const num = Number(amount) || 0
  const formatted = new Intl.NumberFormat('uz-UZ').format(Math.round(num))
  return `${formatted} so'm`
}

export function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('uz-UZ', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function formatDateTime(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('uz-UZ', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export const STATUS_META = {
  NEW: { label: 'Yangi', tone: 'info' },
  ACCEPTED: { label: 'Qabul qilindi', tone: 'primary' },
  COOKING: { label: 'Tayyorlanmoqda', tone: 'warning' },
  ON_DELIVERY: { label: 'Yetkazilmoqda', tone: 'info' },
  DELIVERED: { label: 'Yetkazildi', tone: 'success' },
  CANCELED: { label: 'Bekor qilindi', tone: 'danger' },
  ACTIVE: { label: 'Faol', tone: 'success' },
  BLOCKED: { label: 'Bloklangan', tone: 'danger' },
  INCOME: { label: 'Kirim', tone: 'success' },
  EXPENSE: { label: 'Chiqim', tone: 'danger' },
  TOPUP: { label: "To'ldirish", tone: 'info' },
  WITHDRAW: { label: 'Yechish', tone: 'warning' },
}

export function getStatusMeta(status) {
  if (!status) return { label: "Noma'lum", tone: 'neutral' }
  return STATUS_META[status] || { label: String(status), tone: 'neutral' }
}

export function getInitials(name) {
  if (!name) return 'S'
  const parts = String(name).trim().split(/\s+/)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}
