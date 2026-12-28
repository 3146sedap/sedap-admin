import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  ClipboardList,
  Compass,
  MessageCircle,
  MessageSquareQuote,
  Search,
  X,
} from 'lucide-react'
import { getVisibleNavItems } from '../../config/navigation'
import { PERMISSIONS } from '../../config/permissions'
import { useAuth } from '../../context/AuthContext'
import chatsData from '../../data/chats.json'
import ordersData from '../../data/orders.json'
import reviewsData from '../../data/reviews.json'
import { formatCurrency } from '../../lib/format'
import { StatusBadge } from '../ui'

const MAX_PER_GROUP = 4

export default function HeaderSearch() {
  const { user, can } = useAuth()
  const navigate = useNavigate()

  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)

  const containerRef = useRef(null)
  const inputRef = useRef(null)
  const mobileInputRef = useRef(null)

  const visibleNav = useMemo(() => getVisibleNavItems(user), [user])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const cleanNum = q.replace(/^#/, '')

    const pages = visibleNav
      .filter((item) => {
        if (!q) return true
        return (
          item.label.toLowerCase().includes(q) ||
          item.path.toLowerCase().includes(q)
        )
      })
      .slice(0, q ? MAX_PER_GROUP : 5)
      .map((item) => ({
        key: `page-${item.path}`,
        group: 'Sahifalar',
        title: item.label,
        subtitle: item.path,
        to: item.path,
        icon: item.icon || Compass,
        iconClass: 'bg-[#00B074]/12 text-[#00B074]',
      }))

    if (!q) {
      return { groups: pages.length ? [{ label: 'Tezkor sahifalar', items: pages }] : [], flat: pages }
    }

    const orders = can(PERMISSIONS.ORDERS_READ)
      ? ordersData
          .filter((o) => {
            const itemsText = (o.items || []).map((it) => it.name).join(' ')
            const haystack = `${o.id} ${o.customer?.name || ''} ${o.customer?.phone || ''} ${o.address || ''} ${itemsText}`.toLowerCase()
            return haystack.includes(q) || (cleanNum && String(o.id).includes(cleanNum))
          })
          .slice(0, MAX_PER_GROUP)
          .map((o) => ({
            key: `order-${o.id}`,
            group: 'Buyurtmalar',
            title: `#${o.id} · ${o.customer?.name || 'Mijoz'}`,
            subtitle: `${formatCurrency(o.total)} · ${o.customer?.phone || ''}`,
            status: o.status,
            to: `/orders/${o.id}`,
            icon: ClipboardList,
            iconClass: 'bg-[#2D9CDB]/12 text-[#2D9CDB]',
          }))
      : []

    const reviews = can(PERMISSIONS.REVIEWS_REPLY)
      ? reviewsData
          .filter((r) => {
            const haystack = `${r.user?.name || ''} ${r.food?.name || ''} ${r.text || ''} ${r.orderId || ''}`.toLowerCase()
            return haystack.includes(q)
          })
          .slice(0, MAX_PER_GROUP)
          .map((r) => ({
            key: `review-${r.id}`,
            group: 'Sharhlar',
            title: `${r.user?.name || 'Mijoz'} · ${r.food?.name || 'Taom'}`,
            subtitle: `${r.rating} ★ · ${r.text || ''}`,
            to: '/reviews',
            icon: MessageSquareQuote,
            iconClass: 'bg-[#F7C604]/18 text-[#9c7b00] dark:text-[#F7C604]',
          }))
      : []

    const chats = can(PERMISSIONS.CHAT_REPLY)
      ? chatsData
          .filter((c) => {
            const haystack = `${c.name || ''} ${c.role || ''} ${c.description || ''}`.toLowerCase()
            return haystack.includes(q)
          })
          .slice(0, MAX_PER_GROUP)
          .map((c) => ({
            key: `chat-${c.id}`,
            group: 'Chat',
            title: c.name,
            subtitle: c.role || c.lastSeen || 'Suhbat',
            to: '/chat',
            icon: MessageCircle,
            iconClass: 'bg-[#00B074]/12 text-[#00B074]',
          }))
      : []

    const groups = [
      pages.length ? { label: 'Sahifalar', items: pages } : null,
      orders.length ? { label: 'Buyurtmalar', items: orders } : null,
      reviews.length ? { label: 'Sharhlar', items: reviews } : null,
      chats.length ? { label: 'Chat', items: chats } : null,
    ].filter(Boolean)

    return {
      groups,
      flat: groups.flatMap((g) => g.items),
    }
  }, [query, visibleNav, can])

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (window.innerWidth < 640) {
          setMobileOpen(true)
          setOpen(true)
          setTimeout(() => mobileInputRef.current?.focus(), 20)
        } else {
          setOpen(true)
          inputRef.current?.focus()
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    const onClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
        setMobileOpen(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  const selectItem = (item) => {
    if (!item) return
    navigate(item.to)
    setOpen(false)
    setMobileOpen(false)
    setQuery('')
    setActiveIndex(-1)
    inputRef.current?.blur()
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setOpen(false)
      setMobileOpen(false)
      setActiveIndex(-1)
      e.currentTarget.blur()
      return
    }
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setOpen(true)
      return
    }
    if (!results.flat.length) return

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((prev) => (prev + 1) % results.flat.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((prev) => (prev <= 0 ? results.flat.length - 1 : prev - 1))
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault()
      selectItem(results.flat[activeIndex])
    } else if (e.key === 'Enter' && results.flat.length > 0 && query.trim()) {
      e.preventDefault()
      selectItem(results.flat[0])
    }
  }

  const renderDropdown = () => {
    if (!open) return null
    let runningIndex = -1

    return (
      <div
        role="listbox"
        aria-label="Qidiruv natijalari"
        className="absolute top-full left-0 z-50 mt-2 max-h-[70vh] w-full overflow-y-auto rounded-2xl border border-slate-200/80 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-800"
      >
        {results.groups.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <Search className="mx-auto mb-2 h-6 w-6 text-[#A3A3A3]" />
            <p className="text-sm font-semibold text-[#464255] dark:text-slate-100">
              Hech narsa topilmadi
            </p>
            <p className="mt-0.5 text-xs text-[#A3A3A3] dark:text-slate-400">
              &ldquo;{query}&rdquo; bo&apos;yicha mos ma&apos;lumot chiqmadi
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {results.groups.map((group) => (
              <div key={group.label}>
                <p className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#A3A3A3] dark:text-slate-400">
                  {group.label}
                </p>
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    runningIndex += 1
                    const idx = runningIndex
                    const Icon = item.icon
                    const isActive = idx === activeIndex
                    return (
                      <button
                        key={item.key}
                        type="button"
                        role="option"
                        aria-selected={isActive}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => selectItem(item)}
                        className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors ${
                          isActive
                            ? 'bg-[#00B074]/10 text-[#00B074] dark:bg-[#00B074]/20'
                            : 'text-[#464255] hover:bg-[#F3F2F7] dark:text-slate-100 dark:hover:bg-slate-700/60'
                        }`}
                      >
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.iconClass}`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="truncate text-sm font-semibold">
                              {item.title}
                            </p>
                            {item.status && (
                              <StatusBadge status={item.status} className="shrink-0" />
                            )}
                          </div>
                          <p className="truncate text-xs text-[#A3A3A3] dark:text-slate-400">
                            {item.subtitle}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-[#A3A3A3]" />
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div ref={containerRef} className="relative flex min-w-0 flex-1 items-center">
      {/* Desktop qidiruv */}
      <div className="relative hidden max-w-md flex-1 sm:block">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#A3A3A3]" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value)
            setOpen(true)
            setActiveIndex(-1)
          }}
          onKeyDown={handleKeyDown}
          placeholder="Buyurtma, taom, mijoz yoki sahifa..."
          aria-label="Qidirish"
          aria-expanded={open}
          className="h-10 w-full rounded-xl border border-transparent bg-white pl-10 pr-20 text-sm text-[#464255] placeholder-[#A3A3A3] shadow-xs transition focus:border-[#00B074] focus:outline-none dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400 [&::-webkit-search-cancel-button]:hidden"
        />
        <div className="absolute top-1/2 right-2.5 flex -translate-y-1/2 items-center gap-1">
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setActiveIndex(-1)
                inputRef.current?.focus()
              }}
              aria-label="Qidiruvni tozalash"
              className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg text-[#A3A3A3] hover:bg-slate-100 hover:text-[#464255] dark:hover:bg-slate-700 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <kbd className="hidden rounded-md border border-slate-200 bg-[#F3F2F7] px-1.5 py-0.5 text-[10px] font-semibold text-[#A3A3A3] md:inline-block dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
              Ctrl K
            </kbd>
          )}
        </div>
        {!mobileOpen && renderDropdown()}
      </div>

      {/* Mobil qidiruv tugmasi */}
      <button
        type="button"
        onClick={() => {
          setMobileOpen(true)
          setOpen(true)
          setTimeout(() => mobileInputRef.current?.focus(), 20)
        }}
        aria-label="Qidirishni ochish"
        className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-white text-[#464255] shadow-xs hover:bg-slate-50 sm:hidden dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
      >
        <Search className="h-[18px] w-[18px]" />
      </button>

      {/* Mobil qidiruv paneli */}
      {mobileOpen && (
        <div className="fixed inset-x-0 top-0 z-50 border-b border-slate-200 bg-[#F3F2F7] px-4 py-3 shadow-lg sm:hidden dark:border-slate-800 dark:bg-slate-900">
          <div className="relative flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#A3A3A3]" />
              <input
                ref={mobileInputRef}
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setOpen(true)
                  setActiveIndex(-1)
                }}
                onKeyDown={handleKeyDown}
                placeholder="Qidirish..."
                aria-label="Mobil qidirish"
                className="h-10 w-full rounded-xl border border-[#00B074] bg-white pl-10 pr-9 text-sm text-[#464255] placeholder-[#A3A3A3] focus:outline-none dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400 [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('')
                    mobileInputRef.current?.focus()
                  }}
                  aria-label="Tozalash"
                  className="absolute top-1/2 right-2.5 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[#A3A3A3]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false)
                setOpen(false)
              }}
              aria-label="Yopish"
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-white text-[#464255] dark:bg-slate-800 dark:text-slate-200"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="relative">{renderDropdown()}</div>
        </div>
      )}
    </div>
  )
}
