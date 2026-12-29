import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Bell,
  Check,
  CheckCheck,
  ClipboardList,
  MessageCircle,
  MessageSquareQuote,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react'
import { PERMISSIONS } from '../../config/permissions'
import { useAuth } from '../../context/AuthContext'
import chatsData from '../../data/chats.json'
import ordersData from '../../data/orders.json'
import reviewsData from '../../data/reviews.json'
import { formatCurrency, formatDateTime } from '../../lib/format'

const STORAGE_KEY = 'sedap_notifications_state_v1'

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { readIds: [], dismissedIds: [] }
    const parsed = JSON.parse(raw)
    return {
      readIds: Array.isArray(parsed?.readIds) ? parsed.readIds : [],
      dismissedIds: Array.isArray(parsed?.dismissedIds) ? parsed.dismissedIds : [],
    }
  } catch {
    return { readIds: [], dismissedIds: [] }
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // ignore storage errors
  }
}

export default function NotificationsPopover() {
  const { can } = useAuth()
  const navigate = useNavigate()

  const [open, setOpen] = useState(false)
  const [filter, setFilter] = useState('all')
  const [state, setState] = useState(loadState)
  const wrapperRef = useRef(null)

  const baseNotifications = useMemo(() => {
    const list = []

    if (can(PERMISSIONS.ORDERS_READ)) {
      const newOrders = ordersData
        .filter((o) => o.status === 'NEW')
        .slice(0, 3)
      for (const order of newOrders) {
        list.push({
          id: `order-new-${order.id}`,
          title: `Yangi buyurtma #${order.id}`,
          description: `${order.customer?.name || 'Mijoz'} · ${formatCurrency(order.total)}`,
          time: formatDateTime(order.createdAt),
          to: `/orders/${order.id}`,
          icon: ClipboardList,
          iconClass: 'bg-[#2D9CDB]/12 text-[#2D9CDB]',
        })
      }
    }

    if (can(PERMISSIONS.REVIEWS_REPLY)) {
      const pendingReviews = reviewsData
        .filter((r) => !r.reply)
        .slice(0, 2)
      for (const review of pendingReviews) {
        list.push({
          id: `review-pending-${review.id}`,
          title: `Javob kutilayotgan sharh (${review.rating} ★)`,
          description: `${review.user?.name || 'Mijoz'} · ${review.food?.name || 'Taom'}`,
          time: formatDateTime(review.createdAt),
          to: '/reviews',
          icon: MessageSquareQuote,
          iconClass: 'bg-[#F7C604]/18 text-[#9c7b00] dark:text-[#F7C604]',
        })
      }
    }

    if (can(PERMISSIONS.CHAT_REPLY)) {
      const unreadChats = chatsData
        .filter((c) => Number(c.unreadCount) > 0)
        .slice(0, 2)
      for (const chat of unreadChats) {
        list.push({
          id: `chat-unread-${chat.id}`,
          title: `${chat.name} · ${chat.unreadCount} ta yangi xabar`,
          description: chat.description || chat.role || 'Suhbatni ochish',
          time: 'Yaqinda',
          to: '/chat',
          icon: MessageCircle,
          iconClass: 'bg-[#00B074]/12 text-[#00B074]',
        })
      }
    }

    return list
  }, [can])

  const notifications = useMemo(() => {
    const readSet = new Set(state.readIds)
    const dismissedSet = new Set(state.dismissedIds)
    return baseNotifications
      .filter((item) => !dismissedSet.has(item.id))
      .map((item) => ({ ...item, unread: !readSet.has(item.id) }))
  }, [baseNotifications, state])

  const unreadCount = useMemo(
    () => notifications.filter((n) => n.unread).length,
    [notifications]
  )

  const hasDismissed = state.dismissedIds.length > 0 && baseNotifications.length > 0

  const visibleItems = useMemo(() => {
    if (filter === 'unread') return notifications.filter((n) => n.unread)
    return notifications
  }, [notifications, filter])

  const updateState = (updater) => {
    setState((prev) => {
      const next = updater(prev)
      saveState(next)
      return next
    })
  }

  const markAsRead = (id) => {
    updateState((prev) =>
      prev.readIds.includes(id)
        ? prev
        : { ...prev, readIds: [...prev.readIds, id] }
    )
  }

  const dismiss = (id) => {
    updateState((prev) =>
      prev.dismissedIds.includes(id)
        ? prev
        : { ...prev, dismissedIds: [...prev.dismissedIds, id] }
    )
  }

  const markAllRead = () => {
    updateState((prev) => ({
      ...prev,
      readIds: Array.from(new Set([...prev.readIds, ...notifications.map((n) => n.id)])),
    }))
  }

  const clearAll = () => {
    updateState((prev) => ({
      ...prev,
      dismissedIds: Array.from(
        new Set([...prev.dismissedIds, ...notifications.map((n) => n.id)])
      ),
    }))
  }

  const restoreAll = () => {
    updateState(() => ({ readIds: [], dismissedIds: [] }))
    setFilter('all')
  }

  useEffect(() => {
    const onClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onClickOutside)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Bildirishnomalar"
        aria-expanded={open}
        title="Bildirishnomalar"
        className={`relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl transition ${
          open
            ? 'bg-[#2D9CDB] text-white shadow-xs'
            : 'bg-[#2D9CDB]/12 text-[#2D9CDB] hover:bg-[#2D9CDB]/20'
        }`}
      >
        <Bell className="h-[18px] w-[18px]" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF5B5B] px-1 text-[10px] font-bold text-white shadow-xs">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Bildirishnomalar ro'yxati"
          className="fixed top-[68px] right-4 left-4 z-50 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xl sm:absolute sm:top-full sm:right-0 sm:left-auto sm:mt-2 sm:w-96 dark:border-slate-700 dark:bg-slate-800"
        >
          {/* Sarlavha */}
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-700">
            <div>
              <h3 className="text-sm font-bold text-[#464255] dark:text-slate-100">
                Bildirishnomalar
              </h3>
              <p className="text-xs text-[#A3A3A3] dark:text-slate-400">
                {unreadCount > 0
                  ? `${unreadCount} ta o'qilmagan xabar`
                  : "Hammasi o'qilgan"}
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#00B074] transition hover:bg-[#00B074]/10"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Hammasini o&apos;qish
              </button>
            )}
          </div>

          {/* Filtr tablar */}
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2 dark:border-slate-700">
            <div className="inline-flex rounded-lg bg-[#F3F2F7] p-0.5 dark:bg-slate-900/70">
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                  filter === 'all'
                    ? 'bg-white text-[#464255] shadow-xs dark:bg-slate-700 dark:text-slate-100'
                    : 'text-[#A3A3A3] hover:text-[#464255] dark:text-slate-400'
                }`}
              >
                Barchasi ({notifications.length})
              </button>
              <button
                type="button"
                onClick={() => setFilter('unread')}
                className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                  filter === 'unread'
                    ? 'bg-white text-[#464255] shadow-xs dark:bg-slate-700 dark:text-slate-100'
                    : 'text-[#A3A3A3] hover:text-[#464255] dark:text-slate-400'
                }`}
              >
                O&apos;qilmagan ({unreadCount})
              </button>
            </div>

            {notifications.length > 0 && (
              <button
                type="button"
                onClick={clearAll}
                title="Ro'yxatni tozalash"
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-[#A3A3A3] transition hover:bg-slate-100 hover:text-[#FF5B5B] dark:hover:bg-slate-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Tozalash
              </button>
            )}
          </div>

          {/* Ro'yxat */}
          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-700/70">
            {visibleItems.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <div className="mx-auto mb-2.5 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F3F2F7] text-[#A3A3A3] dark:bg-slate-700/60 dark:text-slate-400">
                  <Bell className="h-5 w-5" />
                </div>
                <p className="text-sm font-semibold text-[#464255] dark:text-slate-100">
                  Yangi bildirishnomalar yo&apos;q
                </p>
                <p className="mt-0.5 text-xs text-[#A3A3A3] dark:text-slate-400">
                  {filter === 'unread'
                    ? "Barcha bildirishnomalar o'qib chiqilgan."
                    : "Hozircha ro'yxat bo'sh."}
                </p>
                {hasDismissed && (
                  <button
                    type="button"
                    onClick={restoreAll}
                    className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#00B074]/12 px-3 py-1.5 text-xs font-semibold text-[#00B074] transition hover:bg-[#00B074]/20"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Qayta tiklash
                  </button>
                )}
              </div>
            ) : (
              visibleItems.map((item) => {
                const Icon = item.icon
                return (
                  <div
                    key={item.id}
                    className={`group relative flex items-start gap-3 px-4 py-3 transition-colors ${
                      item.unread
                        ? 'bg-[#2D9CDB]/5 dark:bg-[#2D9CDB]/10'
                        : 'hover:bg-[#F3F2F7]/70 dark:hover:bg-slate-700/40'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        markAsRead(item.id)
                        setOpen(false)
                        navigate(item.to)
                      }}
                      className="flex min-w-0 flex-1 cursor-pointer items-start gap-3 text-left"
                    >
                      <span
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.iconClass}`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          {item.unread && (
                            <span className="h-2 w-2 shrink-0 rounded-full bg-[#2D9CDB]" />
                          )}
                          <p className="truncate text-sm font-semibold text-[#464255] dark:text-slate-100">
                            {item.title}
                          </p>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-[#464255]/80 dark:text-slate-300">
                          {item.description}
                        </p>
                        <p className="mt-1 text-[11px] text-[#A3A3A3] dark:text-slate-400">
                          {item.time}
                        </p>
                      </div>
                    </button>

                    <div className="flex shrink-0 flex-col gap-1">
                      {item.unread && (
                        <button
                          type="button"
                          onClick={() => markAsRead(item.id)}
                          title="O'qilgan deb belgilash"
                          aria-label="O'qilgan deb belgilash"
                          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg text-[#00B074] opacity-100 transition hover:bg-[#00B074]/12 sm:opacity-0 sm:group-hover:opacity-100"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => dismiss(item.id)}
                        title="O'chirish"
                        aria-label="Bildirishnomani o'chirish"
                        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg text-[#A3A3A3] opacity-100 transition hover:bg-slate-200/70 hover:text-[#FF5B5B] sm:opacity-0 sm:group-hover:opacity-100 dark:hover:bg-slate-700"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )
              })
            )}
          </div>

          {/* Pastki havola */}
          {can(PERMISSIONS.ORDERS_READ) && (
            <div className="border-t border-slate-100 bg-[#F3F2F7]/50 px-4 py-2.5 dark:border-slate-700 dark:bg-slate-900/40">
              <button
                type="button"
                onClick={() => {
                  setOpen(false)
                  navigate('/orders')
                }}
                className="flex w-full cursor-pointer items-center justify-center gap-1.5 text-xs font-semibold text-[#2D9CDB] transition hover:text-[#00B074]"
              >
                Barcha buyurtmalarga o&apos;tish
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
