import { useState } from 'react'
import {
  Briefcase,
  Clock,
  Download,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Pin,
  Star,
  Store,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { formatCurrency, getInitials } from '../../lib/format'
import { StatusBadge } from '../ui'
import {
  ORDER_STATUS_OPTIONS,
  ORDER_STEPS,
  formatTime,
  getOrderTotal,
  getRoleBadgeClass,
} from './chatUtils'
import { ConversationAvatar } from './ConversationList'

export default function CustomerInfoPanel({
  conversation,
  participants,
  currentSenderId,
  onOpenDirectChat,
  onClose,
  onTogglePin,
  onToggleMute,
  onMarkUnread,
  onUpdateOrderStatus,
  onUpdateNote,
  onPreviewImage,
  onNotify,
  canReply,
}) {
  const [notifyInChat, setNotifyInChat] = useState(true)

  if (!conversation) return null

  const isGroup = conversation.type === 'group'
  const isVendor = Boolean(conversation.isVendor)
  const isStaff = Boolean(conversation.isStaff)
  const order = conversation.order
  const subtotal = order
    ? order.items.reduce((sum, item) => sum + item.qty * item.price, 0)
    : 0
  const total = getOrderTotal(order)
  const sharedMedia = conversation.messages.filter(
    (m) => m.type === 'image' && m.imageUrl
  )
  const stepIndex = order
    ? ORDER_STEPS.findIndex((s) => s.key === order.status)
    : -1

  const groupMembers = isGroup
    ? (conversation.memberIds || [])
        .map((id) => participants.find((p) => p.id === id))
        .filter(Boolean)
    : []
  const groupStaff = groupMembers.filter((m) => !m.isVendor)
  const groupVendors = groupMembers.filter((m) => m.isVendor)

  const handleExport = () => {
    const lines = conversation.messages.map((m) => {
      const who =
        m.senderName || (m.sender === 'me' ? 'Admin' : conversation.name)
      const body = m.text || m.imageCaption || m.fileName || `[${m.type}]`
      return `[${formatTime(m.timestamp)}] ${who}: ${body}`
    })
    const header = `Sedap Chat — ${conversation.name} (${conversation.role})\n${'='.repeat(44)}\n\n`
    const blob = new Blob([header + lines.join('\n')], {
      type: 'text/plain;charset=utf-8',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `sedap-chat-${conversation.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`
    link.click()
    URL.revokeObjectURL(url)
    onNotify('Suhbat tarixi yuklab olindi')
  }

  const renderMemberRow = (member) => {
    const [c1, c2] = member.avatarColor
    const isSelf = member.id === currentSenderId
    return (
      <div
        key={member.id}
        className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-[#F7F9FC] p-2 dark:border-slate-700/80 dark:bg-slate-900/50"
      >
        <div
          className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[11px] font-bold text-white"
          style={{
            background: `linear-gradient(135deg, ${c1}, ${c2})`,
          }}
        >
          {member.isVendor ? (
            <Store className="h-4 w-4" />
          ) : (
            getInitials(member.name)
          )}
          <span
            className={`absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-white dark:border-slate-900 ${
              member.status === 'online'
                ? 'bg-emerald-500'
                : member.status === 'away'
                  ? 'bg-amber-400'
                  : 'bg-slate-400'
            }`}
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-bold text-[#464255] dark:text-white">
            {member.name}
            {isSelf && (
              <span className="ml-1 text-[10px] font-semibold text-[#00B074]">
                (Siz)
              </span>
            )}
          </p>
          <div className="mt-0.5 flex items-center gap-1.5">
            <span
              className={`rounded-md px-1.5 py-[1px] text-[9.5px] font-bold leading-none ${getRoleBadgeClass(member.role)}`}
            >
              {member.role}
            </span>
            <span className="truncate text-[10.5px] text-[#A3A3A3]">
              {member.department}
            </span>
          </div>
        </div>
        {!isSelf && (
          <button
            type="button"
            onClick={() => onOpenDirectChat(member)}
            title={`${member.name}ga shaxsiy xabar yozish`}
            aria-label={`${member.name}ga xabar yozish`}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-[#00B074] hover:text-[#00B074] cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            <MessageSquare className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    )
  }

  return (
    <aside
      className="flex h-full min-h-0 flex-col border-l border-slate-200/70 bg-white dark:border-slate-700/80 dark:bg-slate-800/95"
      aria-label="Tafsilotlar paneli"
    >
      <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-4 py-3.5 dark:border-slate-700/80">
        <h3 className="text-sm font-extrabold text-[#464255] dark:text-white">
          {isGroup
            ? "Guruh a'zolari"
            : isVendor
              ? "Sotuvchi ma'lumotlari"
              : isStaff
                ? "Xodim ma'lumotlari"
                : 'Tafsilotlar'}
        </h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Panelni yopish"
          className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer dark:hover:bg-slate-700"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto p-4 [scrollbar-width:thin] [scrollbar-color:rgba(148,163,184,0.45)_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300/70 dark:[&::-webkit-scrollbar-thumb]:bg-slate-600/70">
        {/* Summary */}
        <div className="flex flex-col items-center text-center">
          <ConversationAvatar conversation={conversation} size={58} />
          <h4 className="mt-2.5 text-[15.5px] font-extrabold text-[#464255] dark:text-white">
            {conversation.name}
          </h4>
          {isGroup && conversation.description && (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {conversation.description}
            </p>
          )}
          <div className="mt-1.5 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span
              className={`rounded-md px-2 py-0.5 text-[10.5px] font-bold ${getRoleBadgeClass(conversation.role)}`}
            >
              {conversation.role}
            </span>
            {isGroup ? (
              <span>{groupMembers.length} a'zo</span>
            ) : isVendor ? (
              <>
                <span className="inline-flex items-center gap-0.5 font-bold text-amber-500">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  {(conversation.rating || 5).toFixed(1)}
                </span>
                <span>{conversation.totalOrders || 0} yetkazish</span>
              </>
            ) : (
              <span>{conversation.department}</span>
            )}
          </div>

          <div className="mt-3.5 grid w-full grid-cols-4 gap-1.5">
            <button
              type="button"
              onClick={() => onTogglePin(conversation.id)}
              className={`flex flex-col items-center gap-1 rounded-xl border py-2 text-[10.5px] font-semibold transition cursor-pointer ${
                conversation.pinned
                  ? 'border-[#00B074]/30 bg-[#00B074]/12 text-[#00B074]'
                  : 'border-slate-200 bg-[#F7F9FC] text-slate-500 hover:border-[#00B074] hover:text-[#00B074] dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-300'
              }`}
            >
              <Pin className="h-4 w-4" />
              <span>{conversation.pinned ? 'Muhim' : 'Biriktir'}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleMute(conversation.id)}
              className={`flex flex-col items-center gap-1 rounded-xl border py-2 text-[10.5px] font-semibold transition cursor-pointer ${
                conversation.muted
                  ? 'border-[#00B074]/30 bg-[#00B074]/12 text-[#00B074]'
                  : 'border-slate-200 bg-[#F7F9FC] text-slate-500 hover:border-[#00B074] hover:text-[#00B074] dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-300'
              }`}
            >
              {conversation.muted ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
              <span>{conversation.muted ? 'Jim' : 'Ovoz'}</span>
            </button>

            <button
              type="button"
              onClick={() => onMarkUnread(conversation.id)}
              className="flex flex-col items-center gap-1 rounded-xl border border-slate-200 bg-[#F7F9FC] py-2 text-[10.5px] font-semibold text-slate-500 transition hover:border-[#00B074] hover:text-[#00B074] cursor-pointer dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-300"
            >
              <MessageSquare className="h-4 w-4" />
              <span>Yangi</span>
            </button>

            <button
              type="button"
              onClick={handleExport}
              className="flex flex-col items-center gap-1 rounded-xl border border-slate-200 bg-[#F7F9FC] py-2 text-[10.5px] font-semibold text-slate-500 transition hover:border-[#00B074] hover:text-[#00B074] cursor-pointer dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-300"
            >
              <Download className="h-4 w-4" />
              <span>Eksport</span>
            </button>
          </div>
        </div>

        {/* Group members split by Xodimlar & Sotuvchilar */}
        {isGroup && (
          <div className="space-y-4">
            {groupStaff.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h5 className="text-[11px] font-bold uppercase tracking-wider text-[#A3A3A3]">
                    Xodimlar
                  </h5>
                  <span className="rounded-full bg-[#00B074]/12 px-2 py-0.5 text-[10.5px] font-bold text-[#00B074]">
                    {groupStaff.length}
                  </span>
                </div>
                <div className="space-y-1.5">
                  {groupStaff.map(renderMemberRow)}
                </div>
              </div>
            )}

            {groupVendors.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h5 className="text-[11px] font-bold uppercase tracking-wider text-[#A3A3A3]">
                    Sotuvchilar
                  </h5>
                  <span className="rounded-full bg-orange-500/15 px-2 py-0.5 text-[10.5px] font-bold text-orange-600 dark:text-orange-300">
                    {groupVendors.length}
                  </span>
                </div>
                <div className="space-y-1.5">
                  {groupVendors.map(renderMemberRow)}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Direct chat details */}
        {!isGroup && (
          <div className="space-y-2">
            <h5 className="text-[11px] font-bold uppercase tracking-wider text-[#A3A3A3]">
              {isVendor ? "Do'kon va aloqa" : 'Aloqa va smena'}
            </h5>
            <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
              {conversation.department && (
                <div className="flex items-start gap-2">
                  <Briefcase className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00B074]" />
                  <span>{conversation.department}</span>
                </div>
              )}
              {conversation.shift && (
                <div className="flex items-start gap-2">
                  <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00B074]" />
                  <span>Ish vaqti: {conversation.shift}</span>
                </div>
              )}
              {conversation.phone && (
                <div className="flex items-start gap-2">
                  <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00B074]" />
                  <span>{conversation.phone}</span>
                </div>
              )}
              {conversation.email && (
                <div className="flex items-start gap-2">
                  <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00B074]" />
                  <span className="truncate">{conversation.email}</span>
                </div>
              )}
              {conversation.location && (
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00B074]" />
                  <span>{conversation.location}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Active Supply Order (for sellers) */}
        {order && (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h5 className="text-[11px] font-bold uppercase tracking-wider text-[#A3A3A3]">
                {isVendor ? "Ta'minot buyurtmasi" : 'Faol buyurtma'}
              </h5>
              <StatusBadge status={order.status} />
            </div>

            <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-[#F7F9FC] p-3.5 dark:border-slate-700 dark:bg-slate-900/60">
              <div className="flex items-center justify-between text-xs">
                <strong className="text-sm text-[#464255] dark:text-white">
                  {order.id}
                </strong>
                <span className="inline-flex items-center gap-1 font-semibold text-[#A3A3A3]">
                  <Clock className="h-3.5 w-3.5" />
                  {order.eta}
                </span>
              </div>

              {order.status !== 'CANCELED' && (
                <div className="grid grid-cols-3 gap-1">
                  {ORDER_STEPS.map((step, idx) => (
                    <div
                      key={step.key}
                      className="flex flex-col items-center gap-1 text-center"
                    >
                      <span
                        className={`h-1.5 w-full rounded-full ${
                          idx <= stepIndex
                            ? 'bg-[#00B074]'
                            : 'bg-slate-200 dark:bg-slate-700'
                        }`}
                      />
                      <span
                        className={`text-[10px] font-semibold ${
                          idx <= stepIndex ? 'text-[#00B074]' : 'text-[#A3A3A3]'
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <ul className="space-y-1.5 text-xs">
                {order.items.map((item) => (
                  <li
                    key={item.name}
                    className="flex items-start justify-between gap-2 text-slate-600 dark:text-slate-300"
                  >
                    <span>
                      <b className="text-[#464255] dark:text-white">
                        {item.qty}×
                      </b>{' '}
                      {item.name}
                    </span>
                    <span className="shrink-0 font-medium">
                      {formatCurrency(item.qty * item.price)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="space-y-1 border-t border-dashed border-slate-300 pt-2 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
                <div className="flex justify-between">
                  <span>Oraliq summa</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Yetkazish</span>
                  <span>
                    {order.deliveryFee ? formatCurrency(order.deliveryFee) : 'Bepul'}
                  </span>
                </div>
                <div className="flex justify-between pt-0.5 text-sm font-bold text-[#464255] dark:text-white">
                  <span>Jami</span>
                  <span>{formatCurrency(total)}</span>
                </div>
              </div>

              {canReply && (
                <div className="space-y-2 border-t border-slate-200 pt-2.5 dark:border-slate-700">
                  <label
                    htmlFor="chat-order-status"
                    className="block text-[11px] font-bold text-slate-600 dark:text-slate-300"
                  >
                    Holatni yangilash
                  </label>
                  <select
                    id="chat-order-status"
                    value={order.status}
                    onChange={(e) =>
                      onUpdateOrderStatus(
                        conversation.id,
                        e.target.value,
                        notifyInChat
                      )
                    }
                    className="h-9 w-full rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-[#464255] focus:border-[#00B074] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    {ORDER_STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <input
                      type="checkbox"
                      checked={notifyInChat}
                      onChange={(e) => setNotifyInChat(e.target.checked)}
                      className="accent-[#00B074]"
                    />
                    <span>Chatga xabar yuborish</span>
                  </label>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Internal note */}
        <div className="space-y-1.5">
          <h5 className="text-[11px] font-bold uppercase tracking-wider text-[#A3A3A3]">
            Ichki eslatma
          </h5>
          <textarea
            rows={3}
            value={conversation.note || ''}
            onChange={(e) => onUpdateNote(conversation.id, e.target.value)}
            placeholder="Jamoa uchun eslatma..."
            className="w-full resize-y rounded-xl border border-slate-200 bg-[#F7F9FC] p-2.5 text-xs leading-relaxed text-[#464255] focus:border-[#00B074] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
          />
          <p className="text-[10.5px] text-[#A3A3A3]">Avtomatik saqlanadi</p>
        </div>

        {/* Shared media */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h5 className="text-[11px] font-bold uppercase tracking-wider text-[#A3A3A3]">
              Rasmlar
            </h5>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10.5px] font-bold text-slate-600 dark:bg-slate-700 dark:text-slate-300">
              {sharedMedia.length}
            </span>
          </div>

          {sharedMedia.length === 0 ? (
            <p className="text-xs text-[#A3A3A3]">Hozircha rasmlar yo'q.</p>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {sharedMedia.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() =>
                    onPreviewImage({
                      url: m.imageUrl,
                      caption: m.imageCaption || m.text || 'Yuborilgan rasm',
                    })
                  }
                  className="aspect-[16/10] overflow-hidden rounded-xl border border-slate-200 bg-slate-100 cursor-pointer dark:border-slate-700"
                >
                  <img
                    src={m.imageUrl}
                    alt={m.imageCaption || 'Rasm'}
                    className="h-full w-full object-cover transition hover:scale-105"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}
