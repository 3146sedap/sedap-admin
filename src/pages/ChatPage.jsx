import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Check, MessageSquare, RotateCcw, Users, X } from 'lucide-react'
import ChatWindow from '../components/chat/ChatWindow'
import {
  STAFF_DIRECTORY,
  STORAGE_KEY,
  generateSmartReply,
  getStaffById,
  hydrateConversations,
} from '../components/chat/chatUtils'
import ConversationList from '../components/chat/ConversationList'
import CustomerInfoPanel from '../components/chat/CustomerInfoPanel'
import NewChatModal from '../components/chat/NewChatModal'
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  StatusBadge,
} from '../components/ui'
import { PERMISSIONS } from '../config/permissions'
import { useAuth } from '../context/AuthContext'
import fallbackChats from '../data/chats.json'
import { useApi } from '../hooks/useApi'
import { ApiError, api } from '../lib/api'

function loadCachedChats() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed?.conversations) && parsed.conversations.length > 0) {
      return parsed
    }
  } catch {
    // Ignore corrupted storage
  }
  return null
}

export default function ChatPage() {
  const { user, can } = useAuth()
  const canReply = can(PERMISSIONS.CHAT_REPLY)

  const [activeId, setActiveId] = useState(null)
  const [selectedSenderId, setSelectedSenderId] = useState(null)
  const [drafts, setDrafts] = useState({})
  const [searchQuery, setSearchQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [typingMap, setTypingMap] = useState({})
  const [showInfoPanel, setShowInfoPanel] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1280 : true
  )
  const [mobileView, setMobileView] = useState('list')
  const [newChatOpen, setNewChatOpen] = useState(false)
  const [lightboxImage, setLightboxImage] = useState(null)
  const [toast, setToast] = useState(null)

  const toastTimerRef = useRef(null)
  const replyTimersRef = useRef([])

  const showToast = useCallback((message) => {
    setToast(message)
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600)
  }, [])

  const currentSender = useMemo(() => {
    if (selectedSenderId) {
      const picked = getStaffById(selectedSenderId)
      if (picked) return picked
    }
    if (user?.id) {
      const matched = getStaffById(user.id)
      if (matched) return matched
      return {
        id: user.id,
        name: user.name || 'Admin',
        role: user.role?.name || 'Xodim',
        avatarColor: ['#00B074', '#0D9488'],
      }
    }
    return STAFF_DIRECTORY[1] || STAFF_DIRECTORY[0]
  }, [selectedSenderId, user])

  const { data, loading, error, refetch, setData } = useApi(async () => {
    try {
      const res = await api.get('/chats?limit=50')
      const items = Array.isArray(res?.items) ? res.items : []
      return {
        items: hydrateConversations(items),
        isFallback: false,
      }
    } catch (err) {
      if (err instanceof ApiError) throw err
      // Backend hali ishga tushirilmagan bo'lsa vaqtinchalik JSON dan foydalanamiz
      const cached = loadCachedChats()
      if (cached) {
        return {
          items: cached.conversations,
          cachedDrafts: cached.drafts || {},
          cachedActiveId: cached.activeId || null,
          isFallback: true,
        }
      }
      return {
        items: hydrateConversations(fallbackChats),
        isFallback: true,
      }
    }
  }, [])

  const conversations = useMemo(() => data?.items || [], [data])
  const cachedActiveId = data?.cachedActiveId
  const cachedDrafts = data?.cachedDrafts

  const effectiveActiveId = useMemo(() => {
    if (activeId && conversations.some((c) => c.id === activeId)) {
      return activeId
    }
    if (
      cachedActiveId &&
      conversations.some((c) => c.id === cachedActiveId)
    ) {
      return cachedActiveId
    }
    return conversations[0]?.id || null
  }, [activeId, cachedActiveId, conversations])

  const effectiveDrafts = useMemo(
    () => ({ ...(cachedDrafts || {}), ...drafts }),
    [cachedDrafts, drafts]
  )

  useEffect(() => {
    if (!data?.isFallback || conversations.length === 0) return
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          conversations,
          activeId: effectiveActiveId,
          drafts: effectiveDrafts,
        })
      )
    } catch {
      // Ignore storage quota errors
    }
  }, [data?.isFallback, conversations, effectiveActiveId, effectiveDrafts])

  useEffect(() => {
    const timers = replyTimersRef.current
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
      timers.forEach((t) => window.clearTimeout(t))
    }
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (lightboxImage) setLightboxImage(null)
        else if (newChatOpen) setNewChatOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightboxImage, newChatOpen])

  const updateConversations = useCallback(
    (updater) => {
      setData((prev) => ({
        ...prev,
        items: updater(prev?.items || []),
      }))
    },
    [setData]
  )

  const totalUnread = useMemo(
    () => conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0),
    [conversations]
  )

  const onlineStaffCount = useMemo(
    () => STAFF_DIRECTORY.filter((s) => s.status === 'online').length,
    []
  )

  const filteredConversations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    const list = conversations.filter((conv) => {
      if (filter === 'staff' && conv.category !== 'staff') return false
      if (filter === 'group' && conv.category !== 'group') return false
      if (filter === 'customer' && conv.category !== 'customer') return false
      if (filter === 'pinned' && !conv.pinned) return false

      if (!query) return true
      const inName = conv.name.toLowerCase().includes(query)
      const inRole = (conv.role || '').toLowerCase().includes(query)
      const inDept = (conv.department || '').toLowerCase().includes(query)
      const inOrder = conv.order?.id?.toLowerCase().includes(query)
      const inMsgs = conv.messages.some(
        (m) =>
          (m.text || '').toLowerCase().includes(query) ||
          (m.senderName || '').toLowerCase().includes(query)
      )
      return inName || inRole || inDept || inOrder || inMsgs
    })

    return [...list].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
      const lastA = a.messages[a.messages.length - 1]?.timestamp || 0
      const lastB = b.messages[b.messages.length - 1]?.timestamp || 0
      return lastB - lastA
    })
  }, [conversations, filter, searchQuery])

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === effectiveActiveId) || null,
    [conversations, effectiveActiveId]
  )

  const handleSelectConversation = useCallback(
    (id) => {
      setActiveId(id)
      setMobileView('chat')
      updateConversations((items) =>
        items.map((c) =>
          c.id === id && c.unreadCount > 0 ? { ...c, unreadCount: 0 } : c
        )
      )
    },
    [updateConversations]
  )

  const handleOpenStaffChat = useCallback(
    (staff) => {
      if (!staff) return
      const existing = conversations.find(
        (c) => c.category === 'staff' && c.staffId === staff.id
      )
      if (existing) {
        handleSelectConversation(existing.id)
        return
      }

      const id = `staff-${staff.id}`
      const newConv = {
        id,
        type: 'direct',
        category: 'staff',
        isStaff: true,
        staffId: staff.id,
        name: staff.name,
        role: staff.role,
        department: staff.department,
        shift: staff.shift,
        status: staff.status,
        lastSeen: staff.lastSeen,
        avatarColor: staff.avatarColor,
        phone: staff.phone,
        email: staff.email,
        location: staff.location,
        pinned: false,
        muted: false,
        unreadCount: 0,
        note: '',
        messages: [],
      }

      updateConversations((items) => [newConv, ...items])
      setActiveId(id)
      setMobileView('chat')
      showToast(`${staff.name} (${staff.role}) bilan chat ochildi`)
    },
    [conversations, handleSelectConversation, showToast, updateConversations]
  )

  const scheduleAutoReply = useCallback(
    (convSnapshot, sentText, sentMsgId, senderId) => {
      const tDelivered = window.setTimeout(() => {
        updateConversations((items) =>
          items.map((c) =>
            c.id !== convSnapshot.id
              ? c
              : {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === sentMsgId ? { ...m, status: 'delivered' } : m
                  ),
                }
          )
        )
      }, 500)
      replyTimersRef.current.push(tDelivered)

      if (convSnapshot.type !== 'group' && convSnapshot.status !== 'online') {
        return
      }

      const tTyping = window.setTimeout(() => {
        setTypingMap((prev) => ({ ...prev, [convSnapshot.id]: true }))
        updateConversations((items) =>
          items.map((c) =>
            c.id !== convSnapshot.id
              ? c
              : {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === sentMsgId ? { ...m, status: 'read' } : m
                  ),
                }
          )
        )
      }, 1000)
      replyTimersRef.current.push(tTyping)

      const tReply = window.setTimeout(() => {
        setTypingMap((prev) => ({ ...prev, [convSnapshot.id]: false }))
        const reply = generateSmartReply(convSnapshot, sentText, senderId)
        const replyMsg = {
          id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          sender: 'them',
          senderId: reply.senderId,
          senderName: reply.senderName,
          senderRole: reply.senderRole,
          senderColor: reply.senderColor,
          type: 'text',
          text: reply.text,
          timestamp: Date.now(),
          status: 'read',
          reactions: {},
        }
        updateConversations((items) =>
          items.map((c) =>
            c.id !== convSnapshot.id
              ? c
              : { ...c, messages: [...c.messages, replyMsg] }
          )
        )
      }, 2600)
      replyTimersRef.current.push(tReply)
    },
    [updateConversations]
  )

  const handleSendMessage = useCallback(
    async (payload) => {
      if (!activeConversation || !canReply) return

      const newMsg = {
        id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sender: 'me',
        senderId: currentSender.id,
        senderName: currentSender.name,
        senderRole: currentSender.role,
        senderColor: currentSender.avatarColor,
        timestamp: Date.now(),
        status: 'sent',
        reactions: {},
        ...payload,
      }

      if (!data?.isFallback) {
        try {
          const saved = await api.post(`/chats/${activeConversation.id}/messages`, {
            text: payload.text,
            type: payload.type,
          })
          updateConversations((items) =>
            items.map((c) =>
              c.id === activeConversation.id
                ? {
                    ...c,
                    unreadCount: 0,
                    messages: [...c.messages, saved || newMsg],
                  }
                : c
            )
          )
          return
        } catch (err) {
          if (err instanceof ApiError) {
            showToast(err.message)
            return
          }
        }
      }

      updateConversations((items) =>
        items.map((c) =>
          c.id === activeConversation.id
            ? { ...c, unreadCount: 0, messages: [...c.messages, newMsg] }
            : c
        )
      )
      scheduleAutoReply(
        activeConversation,
        payload.text || '',
        newMsg.id,
        currentSender.id
      )
    },
    [
      activeConversation,
      canReply,
      currentSender,
      data?.isFallback,
      scheduleAutoReply,
      showToast,
      updateConversations,
    ]
  )

  const handleToggleReaction = useCallback(
    (msgId, emoji) => {
      if (!activeConversation) return
      updateConversations((items) =>
        items.map((c) => {
          if (c.id !== activeConversation.id) return c
          return {
            ...c,
            messages: c.messages.map((m) => {
              if (m.id !== msgId) return m
              const count = m.reactions?.[emoji] || 0
              return {
                ...m,
                reactions: { ...m.reactions, [emoji]: count > 0 ? 0 : 1 },
              }
            }),
          }
        })
      )
    },
    [activeConversation, updateConversations]
  )

  const handleDeleteMessage = useCallback(
    (msgId) => {
      if (!activeConversation) return
      updateConversations((items) =>
        items.map((c) =>
          c.id === activeConversation.id
            ? { ...c, messages: c.messages.filter((m) => m.id !== msgId) }
            : c
        )
      )
      showToast("Xabar o'chirildi")
    },
    [activeConversation, showToast, updateConversations]
  )

  const handleTogglePin = useCallback(
    (id) => {
      updateConversations((items) =>
        items.map((c) => {
          if (c.id !== id) return c
          const next = !c.pinned
          showToast(
            next
              ? `${c.name} muhimlarga biriktirildi`
              : `${c.name} biriktirmadan olindi`
          )
          return { ...c, pinned: next }
        })
      )
    },
    [showToast, updateConversations]
  )

  const handleToggleMute = useCallback(
    (id) => {
      updateConversations((items) =>
        items.map((c) => {
          if (c.id !== id) return c
          const next = !c.muted
          showToast(
            next ? `${c.name} ovozi o'chirildi` : `${c.name} ovozi yoqildi`
          )
          return { ...c, muted: next }
        })
      )
    },
    [showToast, updateConversations]
  )

  const handleMarkUnread = useCallback(
    (id) => {
      updateConversations((items) =>
        items.map((c) =>
          c.id === id ? { ...c, unreadCount: Math.max(1, c.unreadCount) } : c
        )
      )
      showToast("O'qilmagan deb belgilandi")
    },
    [showToast, updateConversations]
  )

  const handleUpdateOrderStatus = useCallback(
    (id, newStatus, notifyInChat) => {
      const target = conversations.find((c) => c.id === id)
      if (!target?.order) return

      const etaMap = {
        COOKING: '20 daq',
        ON_DELIVERY: '8 daq',
        DELIVERED: 'Yetkazildi',
        CANCELED: 'Qaytarilgan',
      }

      const statusMsg = {
        id: `m-${Date.now()}-status`,
        sender: 'me',
        senderId: currentSender.id,
        senderName: currentSender.name,
        senderRole: currentSender.role,
        senderColor: currentSender.avatarColor,
        type: 'order',
        text: `${target.order.id} buyurtma holati yangilandi`,
        orderSnapshot: {
          id: target.order.id,
          summary: target.order.items.map((i) => `${i.qty}× ${i.name}`).join(', '),
          total:
            target.order.items.reduce((s, i) => s + i.qty * i.price, 0) +
            (target.order.deliveryFee || 0),
          status: newStatus,
        },
        timestamp: Date.now(),
        status: 'delivered',
        reactions: {},
      }

      updateConversations((items) =>
        items.map((c) =>
          c.id !== id
            ? c
            : {
                ...c,
                order: {
                  ...c.order,
                  status: newStatus,
                  eta: etaMap[newStatus] || c.order.eta,
                },
                messages: notifyInChat ? [...c.messages, statusMsg] : c.messages,
              }
        )
      )

      showToast(`${target.order.id} holati yangilandi`)
    },
    [conversations, currentSender, showToast, updateConversations]
  )

  const handleUpdateNote = useCallback(
    (id, note) => {
      updateConversations((items) =>
        items.map((c) => (c.id === id ? { ...c, note } : c))
      )
    },
    [updateConversations]
  )

  const handleCreateGroup = useCallback(
    ({ name, description, memberIds, firstMessage }) => {
      const id = `group-${Date.now()}`
      const onlineCount = memberIds.filter(
        (mId) => getStaffById(mId)?.status === 'online'
      ).length

      const newGroup = {
        id,
        type: 'group',
        category: 'group',
        isStaff: true,
        name,
        description,
        role: 'Guruh',
        status: 'online',
        lastSeen: `${memberIds.length} ta xodim · ${onlineCount} onlayn`,
        avatarColor: ['#00B074', '#2D9CDB'],
        memberIds,
        pinned: false,
        muted: false,
        unreadCount: 0,
        note: '',
        messages: firstMessage
          ? [
              {
                id: `m-${Date.now()}`,
                sender: 'me',
                senderId: currentSender.id,
                senderName: currentSender.name,
                senderRole: currentSender.role,
                senderColor: currentSender.avatarColor,
                type: 'text',
                text: firstMessage,
                timestamp: Date.now(),
                status: 'delivered',
                reactions: {},
              },
            ]
          : [],
      }

      updateConversations((items) => [newGroup, ...items])
      setActiveId(id)
      setFilter('all')
      setMobileView('chat')
      setNewChatOpen(false)
      showToast(`"${name}" guruhi yaratildi`)
    },
    [currentSender, showToast, updateConversations]
  )

  const handleResetDemo = () => {
    window.localStorage.removeItem(STORAGE_KEY)
    const fresh = hydrateConversations(fallbackChats)
    setData({ items: fresh, isFallback: true })
    setDrafts({})
    setTypingMap({})
    setSelectedSenderId(null)
    setActiveId(fresh[0].id)
    setFilter('all')
    setSearchQuery('')
    showToast('Demo suhbatlar tiklandi')
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#464255] dark:text-white">
            Chat
          </h1>
          <p className="mt-0.5 text-sm text-[#A3A3A3] dark:text-slate-400">
            Xodimlar o'zaro muloqoti, guruhlar va mijozlar bilan chat
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#00B074]/12 px-3 py-1.5 text-xs font-bold text-[#00B074]">
            <Users className="h-3.5 w-3.5" />
            {STAFF_DIRECTORY.length} ta xodim · {onlineStaffCount} onlayn
          </span>

          {data?.isFallback && (
            <>
              <StatusBadge tone="warning" label="Demo ma'lumot (JSON)" />
              <Button variant="outline" size="sm" onClick={handleResetDemo}>
                <RotateCcw className="h-3.5 w-3.5" />
                Tiklash
              </Button>
            </>
          )}
        </div>
      </div>

      {loading && (
        <Card>
          <LoadingState message="Suhbatlar yuklanmoqda..." />
        </Card>
      )}

      {!loading && error && (
        <Card>
          <ErrorState
            title="Suhbatlarni yuklab bo'lmadi"
            message={error}
            onRetry={refetch}
          />
        </Card>
      )}

      {!loading && !error && conversations.length === 0 && (
        <Card>
          <EmptyState
            icon={MessageSquare}
            title="Hozircha suhbatlar yo'q"
            message="Xodimlar bilan birinchi suhbat yoki guruhni yarating."
            action={
              canReply ? (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setNewChatOpen(true)}
                >
                  Yangi suhbat
                </Button>
              ) : null
            }
          />
        </Card>
      )}

      {!loading && !error && conversations.length > 0 && (
        <div
          className={`relative grid h-[calc(100vh-195px)] min-h-[560px] overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_4px_20px_rgba(0,0,0,0.03)] dark:border-slate-700/80 dark:bg-slate-800/95 ${
            showInfoPanel
              ? 'grid-cols-1 lg:grid-cols-[320px_minmax(0,1fr)] xl:grid-cols-[320px_minmax(0,1fr)_305px]'
              : 'grid-cols-1 lg:grid-cols-[320px_minmax(0,1fr)]'
          }`}
        >
          {/* Left column */}
          <div
            className={`min-h-0 ${
              mobileView === 'chat' ? 'hidden lg:block' : 'block'
            }`}
          >
            <ConversationList
              conversations={filteredConversations}
              staffDirectory={STAFF_DIRECTORY}
              currentSenderId={currentSender.id}
              activeId={effectiveActiveId}
              onSelect={handleSelectConversation}
              onOpenStaffChat={handleOpenStaffChat}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              filter={filter}
              onFilterChange={setFilter}
              typingMap={typingMap}
              onOpenNewChat={() => setNewChatOpen(true)}
              totalUnread={totalUnread}
              canReply={canReply}
            />
          </div>

          {/* Center column */}
          <div
            className={`min-h-0 min-w-0 ${
              mobileView === 'list' ? 'hidden lg:flex' : 'flex'
            }`}
          >
            <ChatWindow
              key={activeConversation?.id || 'none'}
              conversation={activeConversation}
              staffDirectory={STAFF_DIRECTORY}
              currentSender={currentSender}
              onChangeSender={(id) => {
                setSelectedSenderId(id)
                const next = getStaffById(id)
                if (next) showToast(`Endi ${next.name} (${next.role}) nomidan yozmoqdasiz`)
              }}
              allowSenderSwitch={Boolean(data?.isFallback)}
              draft={
                activeConversation
                  ? effectiveDrafts[activeConversation.id] || ''
                  : ''
              }
              onDraftChange={(val) => {
                if (!activeConversation) return
                setDrafts((prev) => ({ ...prev, [activeConversation.id]: val }))
              }}
              onSendMessage={handleSendMessage}
              onToggleReaction={handleToggleReaction}
              onDeleteMessage={handleDeleteMessage}
              isTyping={Boolean(
                activeConversation && typingMap[activeConversation.id]
              )}
              onBackMobile={() => setMobileView('list')}
              showInfoPanel={showInfoPanel}
              onToggleInfoPanel={() => setShowInfoPanel((v) => !v)}
              onPreviewImage={setLightboxImage}
              onNotify={showToast}
              canReply={canReply}
            />
          </div>

          {/* Right column */}
          {showInfoPanel && activeConversation && (
            <>
              <div
                onClick={() => setShowInfoPanel(false)}
                className="absolute inset-0 z-20 bg-slate-900/35 xl:hidden"
                aria-hidden="true"
              />
              <div className="min-h-0 absolute inset-y-0 right-0 z-30 w-[min(315px,92%)] shadow-2xl xl:static xl:z-auto xl:w-auto xl:shadow-none">
                <CustomerInfoPanel
                  conversation={activeConversation}
                  staffDirectory={STAFF_DIRECTORY}
                  currentSenderId={currentSender.id}
                  onOpenStaffChat={handleOpenStaffChat}
                  onClose={() => setShowInfoPanel(false)}
                  onTogglePin={handleTogglePin}
                  onToggleMute={handleToggleMute}
                  onMarkUnread={handleMarkUnread}
                  onUpdateOrderStatus={handleUpdateOrderStatus}
                  onUpdateNote={handleUpdateNote}
                  onPreviewImage={setLightboxImage}
                  onNotify={showToast}
                  canReply={canReply}
                />
              </div>
            </>
          )}
        </div>
      )}

      {newChatOpen && (
        <NewChatModal
          staffDirectory={STAFF_DIRECTORY}
          currentSenderId={currentSender.id}
          onClose={() => setNewChatOpen(false)}
          onOpenStaffChat={handleOpenStaffChat}
          onCreateGroup={handleCreateGroup}
        />
      )}

      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-5 backdrop-blur-xs"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="relative w-full max-w-2xl text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              aria-label="Rasmni yopish"
              className="absolute -top-3 -right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#464255] shadow-lg cursor-pointer dark:bg-slate-800 dark:text-white"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={lightboxImage.url}
              alt={lightboxImage.caption}
              className="max-h-[76vh] w-full rounded-2xl object-contain shadow-2xl"
            />
            <p className="mt-3 text-sm font-semibold text-white">
              {lightboxImage.caption}
            </p>
          </div>
        </div>
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-xl"
        >
          <Check className="h-4 w-4 text-[#00B074]" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  )
}
