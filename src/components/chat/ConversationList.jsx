import {
  Check,
  CheckCheck,
  Image as ImageIcon,
  MessageSquare,
  Mic,
  Paperclip,
  Pin,
  Plus,
  Search,
  ShoppingBag,
  Store,
  Users,
  VolumeX,
} from 'lucide-react'
import { getInitials } from '../../lib/format'
import { Button, EmptyState, Field } from '../ui'
import { formatListTime, getRoleBadgeClass } from './chatUtils'

const FILTERS = [
  { key: 'all', label: 'Barchasi', title: 'Barcha suhbatlar' },
  { key: 'staff', label: 'Xodim', title: 'Xodimlar' },
  { key: 'vendor', label: 'Sotuvchi', title: 'Sotuvchilar' },
  { key: 'group', label: 'Guruh', title: 'Guruhlar' },
  { key: 'pinned', label: 'Muhim', title: 'Muhim suhbatlar' },
]

export function ConversationAvatar({ conversation, size = 44 }) {
  const [c1, c2] = conversation.avatarColor || ['#00B074', '#0D9488']
  const isGroup = conversation.type === 'group'
  const isVendor = Boolean(conversation.isVendor)
  const dotColor =
    conversation.status === 'online'
      ? 'bg-emerald-500'
      : conversation.status === 'away'
        ? 'bg-amber-400'
        : 'bg-slate-400'

  return (
    <div
      className="relative flex shrink-0 items-center justify-center rounded-2xl font-bold text-white shadow-sm select-none"
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.34),
        background: `linear-gradient(135deg, ${c1}, ${c2})`,
      }}
    >
      {isGroup ? (
        <Users
          style={{
            width: Math.round(size * 0.46),
            height: Math.round(size * 0.46),
          }}
        />
      ) : isVendor ? (
        <Store
          style={{
            width: Math.round(size * 0.46),
            height: Math.round(size * 0.46),
          }}
        />
      ) : (
        <span>{getInitials(conversation.name)}</span>
      )}
      {!isGroup && (
        <span
          className={`absolute -right-0.5 -bottom-0.5 h-3 w-3 rounded-full border-2 border-white dark:border-slate-800 ${dotColor}`}
          title={conversation.status}
        />
      )}
    </div>
  )
}

function LastMessagePreview({ conversation, isTyping, currentSenderId }) {
  if (isTyping) {
    return <span className="font-semibold text-[#00B074]">Yozmoqda...</span>
  }

  const last = conversation.messages[conversation.messages.length - 1]
  if (!last) {
    return <span className="italic text-[#A3A3A3]">Hali xabarlar yo'q</span>
  }

  const isMine = last.senderId
    ? last.senderId === currentSenderId
    : last.sender === 'me'
  const prefix = isMine
    ? 'Siz: '
    : conversation.type === 'group' && last.senderName
      ? `${last.senderName.split(' ')[0]}: `
      : ''

  if (last.type === 'image') {
    return (
      <span className="inline-flex items-center gap-1 truncate">
        <ImageIcon className="h-3.5 w-3.5 shrink-0 opacity-80" />
        <span className="truncate">
          {prefix}
          {last.imageCaption || 'Rasm'}
        </span>
      </span>
    )
  }
  if (last.type === 'voice') {
    return (
      <span className="inline-flex items-center gap-1 truncate">
        <Mic className="h-3.5 w-3.5 shrink-0 opacity-80" />
        <span className="truncate">
          {prefix}Ovozli xabar ({last.duration || '0:12'})
        </span>
      </span>
    )
  }
  if (last.type === 'order') {
    return (
      <span className="inline-flex items-center gap-1 truncate">
        <ShoppingBag className="h-3.5 w-3.5 shrink-0 opacity-80" />
        <span className="truncate">
          {prefix}Buyurtma {last.orderSnapshot?.id}
        </span>
      </span>
    )
  }
  if (last.type === 'file') {
    return (
      <span className="inline-flex items-center gap-1 truncate">
        <Paperclip className="h-3.5 w-3.5 shrink-0 opacity-80" />
        <span className="truncate">
          {prefix}
          {last.fileName || 'Fayl'}
        </span>
      </span>
    )
  }
  return (
    <span className="truncate">
      {prefix}
      {last.text}
    </span>
  )
}

export default function ConversationList({
  conversations,
  participants,
  currentSenderId,
  activeId,
  onSelect,
  onOpenDirectChat,
  searchQuery,
  onSearchChange,
  filter,
  onFilterChange,
  typingMap,
  onOpenNewChat,
  totalUnread,
  canReply,
}) {
  const quickPeople = participants.filter((p) => p.id !== currentSenderId)

  return (
    <aside
      className="flex h-full min-h-0 w-full min-w-0 max-w-full flex-col overflow-hidden border-r border-slate-200/70 bg-white dark:border-slate-700/80 dark:bg-slate-800/95"
      aria-label="Suhbatlar ro'yxati"
    >
      {/* Top title & new button */}
      <div className="flex shrink-0 items-center justify-between gap-2 px-4 pt-3.5 pb-2.5">
        <div className="flex items-center gap-2">
          <h2 className="text-[17px] font-extrabold tracking-tight text-[#464255] dark:text-white">
            Suhbatlar
          </h2>
          {totalUnread > 0 && (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#00B074] px-1.5 text-[11px] font-bold text-white shadow-xs">
              {totalUnread}
            </span>
          )}
        </div>

        {canReply && (
          <button
            type="button"
            onClick={onOpenNewChat}
            title="Yangi suhbat yoki guruh"
            aria-label="Yangi suhbat yoki guruh"
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#00B074] text-white shadow-sm shadow-[#00B074]/25 transition hover:bg-[#009662] cursor-pointer"
          >
            <Plus className="h-4 w-4" strokeWidth={2.6} />
          </button>
        )}
      </div>

      {/* Search */}
      <div className="shrink-0 px-3.5 pb-2.5">
        <Field
          icon={Search}
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Xodim, sotuvchi, guruh..."
          aria-label="Suhbatlarni qidirish"
        />
      </div>

      {/* Compact avatar quick-start row with subtle fade edge */}
      <div className="relative shrink-0 border-b border-slate-100 px-3.5 pb-2.5 dark:border-slate-700/70">
        <div className="flex gap-2 overflow-x-auto pr-5 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {quickPeople.map((person) => {
            const [c1, c2] = person.avatarColor
            return (
              <button
                key={person.id}
                type="button"
                onClick={() => onOpenDirectChat(person)}
                title={`${person.name} (${person.role})`}
                className="group flex w-11 shrink-0 flex-col items-center gap-1 cursor-pointer"
              >
                <div
                  className="relative flex h-9 w-9 items-center justify-center rounded-xl text-[11px] font-bold text-white shadow-xs transition group-hover:-translate-y-0.5 group-hover:shadow-md"
                  style={{
                    background: `linear-gradient(135deg, ${c1}, ${c2})`,
                  }}
                >
                  {person.isVendor ? (
                    <Store className="h-4 w-4" />
                  ) : (
                    getInitials(person.name)
                  )}
                  <span
                    className={`absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-white dark:border-slate-800 ${
                      person.status === 'online'
                        ? 'bg-emerald-500'
                        : person.status === 'away'
                          ? 'bg-amber-400'
                          : 'bg-slate-400'
                    }`}
                  />
                </div>
                <span className="w-full truncate text-center text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                  {person.name.split(' ')[0]}
                </span>
              </button>
            )
          })}
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 bottom-2.5 w-8 bg-gradient-to-l from-white to-transparent dark:from-slate-800"
        />
      </div>

      {/* 5 crisp filter tabs fitting 1 row cleanly even at 375px */}
      <div
        className="flex shrink-0 items-center justify-between gap-1 border-b border-slate-100 px-2 py-2 dark:border-slate-700/70"
        role="tablist"
        aria-label="Suhbat filtrlari"
      >
        {FILTERS.map((tab) => {
          const isActive = filter === tab.key
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              title={tab.title}
              aria-selected={isActive}
              onClick={() => onFilterChange(tab.key)}
              className={`min-w-0 flex-1 rounded-lg px-1 py-1.5 text-center text-[11px] font-semibold whitespace-nowrap transition cursor-pointer sm:text-[11.5px] ${
                isActive
                  ? 'bg-[#00B074] text-white shadow-xs'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-[#464255] dark:text-slate-400 dark:hover:bg-slate-700/60 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* List */}
      <div className="min-w-0 flex-1 space-y-1 overflow-y-auto p-2 [scrollbar-width:thin] [scrollbar-color:rgba(148,163,184,0.45)_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300/70 dark:[&::-webkit-scrollbar-thumb]:bg-slate-600/70">
        {conversations.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            title="Suhbat topilmadi"
            message="Qidiruv so'zini yoki filtrni o'zgartirib ko'ring."
            action={
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onSearchChange('')
                  onFilterChange('all')
                }}
              >
                Tozalash
              </Button>
            }
          />
        ) : (
          conversations.map((conv) => {
            const lastMsg = conv.messages[conv.messages.length - 1]
            const isActive = conv.id === activeId
            const isTyping = Boolean(typingMap[conv.id])
            const lastIsMine = lastMsg
              ? lastMsg.senderId
                ? lastMsg.senderId === currentSenderId
                : lastMsg.sender === 'me'
              : false

            return (
              <button
                key={conv.id}
                type="button"
                onClick={() => onSelect(conv.id)}
                className={`relative flex w-full min-w-0 max-w-full items-center gap-3 overflow-hidden rounded-xl px-2.5 py-2.5 text-left transition cursor-pointer ${
                  isActive
                    ? 'bg-[#00B074]/10 ring-1 ring-[#00B074]/25 dark:bg-[#00B074]/18'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-700/40'
                }`}
              >
                {isActive && (
                  <span className="absolute top-3 bottom-3 left-0 w-1 rounded-r-full bg-[#00B074]" />
                )}

                <ConversationAvatar conversation={conv} size={42} />

                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[13.5px] font-bold text-[#464255] dark:text-slate-100">
                      {conv.name}
                    </span>
                    <span
                      className={`shrink-0 text-[10.5px] ${
                        conv.unreadCount > 0
                          ? 'font-bold text-[#00B074]'
                          : 'font-medium text-[#A3A3A3] dark:text-slate-400'
                      }`}
                    >
                      {lastMsg ? formatListTime(lastMsg.timestamp) : ''}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span
                      className={`inline-flex rounded-md px-1.5 py-[2px] text-[9.5px] font-bold leading-none ${getRoleBadgeClass(conv.role)}`}
                    >
                      {conv.role}
                    </span>
                    {conv.type === 'group' ? (
                      <span className="truncate text-[10.5px] font-medium text-[#A3A3A3] dark:text-slate-400">
                        {conv.memberIds?.length || 0} a'zo
                      </span>
                    ) : conv.department ? (
                      <span className="truncate text-[10.5px] font-medium text-[#A3A3A3] dark:text-slate-400">
                        {conv.department}
                      </span>
                    ) : null}
                    <div className="ml-auto flex shrink-0 items-center gap-1">
                      {conv.pinned && <Pin className="h-3 w-3 text-[#00B074]" />}
                      {conv.muted && <VolumeX className="h-3 w-3 text-[#A3A3A3]" />}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <span
                      className={`min-w-0 flex-1 truncate text-xs ${
                        conv.unreadCount > 0
                          ? 'font-semibold text-[#464255] dark:text-slate-100'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      <LastMessagePreview
                        conversation={conv}
                        isTyping={isTyping}
                        currentSenderId={currentSenderId}
                      />
                    </span>

                    {conv.unreadCount > 0 ? (
                      <span className="inline-flex h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-full bg-[#00B074] px-1 text-[10px] font-bold text-white">
                        {conv.unreadCount}
                      </span>
                    ) : lastIsMine ? (
                      <span
                        className={`shrink-0 ${
                          lastMsg.status === 'read'
                            ? 'text-[#00B074]'
                            : 'text-[#A3A3A3]'
                        }`}
                      >
                        {lastMsg.status === 'sent' ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <CheckCheck className="h-3.5 w-3.5" />
                        )}
                      </span>
                    ) : null}
                  </div>
                </div>
              </button>
            )
          })
        )}
      </div>
    </aside>
  )
}
