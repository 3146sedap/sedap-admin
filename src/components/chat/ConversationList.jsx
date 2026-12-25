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
  Users,
  VolumeX,
} from 'lucide-react'
import { getInitials } from '../../lib/format'
import { Button, EmptyState, Field } from '../ui'
import { formatListTime, getRoleBadgeClass } from './chatUtils'

const FILTERS = [
  { key: 'all', label: 'Barchasi' },
  { key: 'staff', label: 'Xodimlar' },
  { key: 'group', label: 'Guruh' },
  { key: 'customer', label: 'Mijozlar' },
  { key: 'pinned', label: 'Muhim' },
]

export function ConversationAvatar({ conversation, size = 44 }) {
  const [c1, c2] = conversation.avatarColor || ['#00B074', '#0D9488']
  const isGroup = conversation.type === 'group'
  const dotColor =
    conversation.status === 'online'
      ? 'bg-[#00B074]'
      : conversation.status === 'away'
        ? 'bg-[#F7C604]'
        : 'bg-slate-400'

  return (
    <div
      className="relative flex shrink-0 items-center justify-center rounded-full font-bold text-white shadow-sm select-none"
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.36),
        background: `linear-gradient(135deg, ${c1}, ${c2})`,
      }}
    >
      {isGroup ? (
        <Users style={{ width: Math.round(size * 0.48), height: Math.round(size * 0.48) }} />
      ) : (
        <span>{getInitials(conversation.name)}</span>
      )}
      {!isGroup && (
        <span
          className={`absolute right-0 bottom-0 h-3 w-3 rounded-full border-2 border-white dark:border-slate-800 ${dotColor}`}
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
        <ImageIcon className="h-3.5 w-3.5 shrink-0" />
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
        <Mic className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate">
          {prefix}Ovozli xabar ({last.duration || '0:12'})
        </span>
      </span>
    )
  }
  if (last.type === 'order') {
    return (
      <span className="inline-flex items-center gap-1 truncate">
        <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate">
          {prefix}Buyurtma {last.orderSnapshot?.id}
        </span>
      </span>
    )
  }
  if (last.type === 'file') {
    return (
      <span className="inline-flex items-center gap-1 truncate">
        <Paperclip className="h-3.5 w-3.5 shrink-0" />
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
  staffDirectory,
  currentSenderId,
  activeId,
  onSelect,
  onOpenStaffChat,
  searchQuery,
  onSearchChange,
  filter,
  onFilterChange,
  typingMap,
  onOpenNewChat,
  totalUnread,
  canReply,
}) {
  const colleagues = staffDirectory.filter((s) => s.id !== currentSenderId)

  return (
    <aside
      className="flex h-full min-h-0 flex-col border-r border-slate-100 bg-white dark:border-slate-700/80 dark:bg-slate-800/95"
      aria-label="Suhbatlar ro'yxati"
    >
      <div className="flex items-center justify-between gap-2 px-4 pt-4 pb-3">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-bold text-[#464255] dark:text-white">
            Suhbatlar
          </h2>
          {totalUnread > 0 && (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#00B074] px-1.5 text-[11px] font-bold text-white">
              {totalUnread}
            </span>
          )}
        </div>

        {canReply && (
          <button
            type="button"
            onClick={onOpenNewChat}
            title="Yangi xodim suhbati yoki guruh yaratish"
            aria-label="Yangi suhbat yoki guruh"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#00B074] text-white shadow-sm shadow-[#00B074]/25 transition hover:bg-[#009662] cursor-pointer"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
          </button>
        )}
      </div>

      <div className="px-4 pb-3">
        <Field
          icon={Search}
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Xodim, guruh, mijoz..."
          aria-label="Suhbatlarni qidirish"
        />
      </div>

      {/* Xodimlar quick horizontal strip */}
      <div className="border-b border-slate-100 px-3 pb-3 dark:border-slate-700/80">
        <div className="mb-2 flex items-center justify-between px-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#A3A3A3]">
            Xodimlar
          </span>
          <span className="text-[11px] font-semibold text-[#00B074]">
            {colleagues.filter((s) => s.status === 'online').length} onlayn
          </span>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {colleagues.map((staff) => {
            const [c1, c2] = staff.avatarColor
            return (
              <button
                key={staff.id}
                type="button"
                onClick={() => onOpenStaffChat(staff)}
                title={`${staff.name} (${staff.role}) bilan yozishish`}
                className="group flex w-14 shrink-0 flex-col items-center gap-1 rounded-xl p-1 text-center transition hover:bg-slate-50 cursor-pointer dark:hover:bg-slate-700/50"
              >
                <div
                  className="relative flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold text-white shadow-xs transition group-hover:scale-105"
                  style={{
                    background: `linear-gradient(135deg, ${c1}, ${c2})`,
                  }}
                >
                  {getInitials(staff.name)}
                  <span
                    className={`absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-white dark:border-slate-800 ${
                      staff.status === 'online'
                        ? 'bg-[#00B074]'
                        : staff.status === 'away'
                          ? 'bg-[#F7C604]'
                          : 'bg-slate-400'
                    }`}
                  />
                </div>
                <span className="w-full truncate text-[10.5px] font-semibold text-[#464255] dark:text-slate-200">
                  {staff.name.split(' ')[0]}
                </span>
                <span className="w-full truncate text-[9.5px] leading-none text-[#A3A3A3]">
                  {staff.role}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Filter tabs */}
      <div
        className="flex items-center justify-between gap-0.5 overflow-x-auto border-b border-slate-100 px-2.5 py-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden dark:border-slate-700/80"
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
              aria-selected={isActive}
              onClick={() => onFilterChange(tab.key)}
              className={`shrink-0 rounded-full px-2.5 py-1 text-[11.5px] font-semibold transition cursor-pointer ${
                isActive
                  ? 'bg-[#00B074]/12 text-[#00B074] dark:bg-[#00B074]/20'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-[#464255] dark:text-slate-400 dark:hover:bg-slate-700/60 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Conversations */}
      <div className="flex-1 space-y-1 overflow-y-auto p-2">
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
                Filtrlarni tozalash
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
                className={`relative flex w-full items-start gap-3 rounded-xl px-2.5 py-2.5 text-left transition cursor-pointer ${
                  isActive
                    ? 'bg-[#00B074]/10 ring-1 ring-[#00B074]/25 dark:bg-[#00B074]/15'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-700/40'
                }`}
              >
                {isActive && (
                  <span className="absolute top-3 bottom-3 left-0 w-1 rounded-r-full bg-[#00B074]" />
                )}

                <ConversationAvatar conversation={conv} size={44} />

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-bold text-[#464255] dark:text-slate-100">
                      {conv.name}
                    </span>
                    <span
                      className={`shrink-0 text-[11px] font-medium ${
                        conv.unreadCount > 0
                          ? 'font-bold text-[#00B074]'
                          : 'text-[#A3A3A3] dark:text-slate-400'
                      }`}
                    >
                      {lastMsg ? formatListTime(lastMsg.timestamp) : ''}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span
                      className={`inline-flex rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none ${getRoleBadgeClass(conv.role)}`}
                    >
                      {conv.role}
                    </span>
                    {conv.type === 'group' ? (
                      <span className="text-[11px] font-medium text-[#A3A3A3] dark:text-slate-400">
                        {conv.memberIds?.length || 0} a'zo
                      </span>
                    ) : conv.order?.id ? (
                      <span className="text-[11px] font-semibold text-[#A3A3A3] dark:text-slate-400">
                        {conv.order.id}
                      </span>
                    ) : conv.department ? (
                      <span className="truncate text-[11px] font-medium text-[#A3A3A3] dark:text-slate-400">
                        {conv.department}
                      </span>
                    ) : null}
                    <div className="ml-auto flex items-center gap-1">
                      {conv.pinned && <Pin className="h-3 w-3 text-[#00B074]" />}
                      {conv.muted && (
                        <VolumeX className="h-3 w-3 text-[#A3A3A3]" />
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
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
                      <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-[#00B074] px-1.5 text-[10px] font-bold text-white">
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
