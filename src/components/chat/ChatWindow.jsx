import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronUp,
  Copy,
  FileText,
  Info,
  MessageSquare,
  Mic,
  Paperclip,
  Pause,
  Phone,
  Play,
  Reply,
  Search,
  Send,
  ShoppingBag,
  Smile,
  Square,
  Store,
  Trash2,
  Video,
  X,
  Zap,
} from 'lucide-react'
import { formatCurrency, getInitials } from '../../lib/format'
import { StatusBadge } from '../ui'
import {
  EMOJI_GROUPS,
  REACTION_CHOICES,
  STAFF_QUICK_REPLIES,
  VENDOR_QUICK_REPLIES,
  formatDateDivider,
  formatTime,
  getRoleBadgeClass,
} from './chatUtils'
import { ConversationAvatar } from './ConversationList'

const WAVE_BARS = [
  28, 52, 74, 42, 86, 62, 34, 92, 58, 44, 78, 50, 38, 68, 46, 32, 60, 40,
]

function highlightMatch(text, query) {
  if (!query || !text) return text
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'))
  return parts.map((part, idx) =>
    part.toLowerCase() === query.toLowerCase() ? (
      <mark key={idx} className="rounded bg-amber-300/60 px-0.5 text-inherit">
        {part}
      </mark>
    ) : (
      part
    )
  )
}

function SenderAvatar({ name, role, color, size = 32 }) {
  const [c1, c2] = color || ['#00B074', '#0D9488']
  const isVendor = role === 'Sotuvchi'
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-xl font-bold text-white shadow-xs select-none"
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.36),
        background: `linear-gradient(135deg, ${c1}, ${c2})`,
      }}
      title={name}
    >
      {isVendor ? <Store className="h-4 w-4" /> : getInitials(name)}
    </div>
  )
}

function VoiceNotePlayer({ message, isMine, isPlaying, onToggle }) {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (!isPlaying) return undefined
    const start = Date.now()
    const totalMs = 4500
    const id = window.setInterval(() => {
      const pct = Math.min(100, ((Date.now() - start) / totalMs) * 100)
      setProgress(pct)
      if (pct >= 100) {
        window.clearInterval(id)
        setProgress(0)
        onToggle(message.id)
      }
    }, 80)
    return () => window.clearInterval(id)
  }, [isPlaying, message.id, onToggle])

  const displayProgress = isPlaying ? progress : 0

  return (
    <div className="flex min-w-[210px] items-center gap-2.5 py-0.5">
      <button
        type="button"
        onClick={() => {
          setProgress(0)
          onToggle(message.id)
        }}
        aria-label={
          isPlaying ? "Ovozli xabarni to'xtatish" : 'Ovozli xabarni tinglash'
        }
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition cursor-pointer ${
          isMine
            ? 'bg-white/25 text-white hover:bg-white/35'
            : 'bg-[#00B074] text-white hover:bg-[#009662]'
        }`}
      >
        {isPlaying ? (
          <Pause className="h-3.5 w-3.5 fill-current" />
        ) : (
          <Play className="h-3.5 w-3.5 translate-x-[1px] fill-current" />
        )}
      </button>

      <div className="flex h-6 flex-1 items-center gap-[3px]" aria-hidden="true">
        {WAVE_BARS.map((h, i) => {
          const barPct = ((i + 1) / WAVE_BARS.length) * 100
          const active = barPct <= displayProgress
          return (
            <span
              key={i}
              style={{ height: `${Math.max(20, h)}%` }}
              className={`flex-1 rounded-full transition-colors ${
                isMine
                  ? active
                    ? 'bg-white'
                    : 'bg-white/40'
                  : active
                    ? 'bg-[#00B074]'
                    : 'bg-slate-300 dark:bg-slate-600'
              }`}
            />
          )
        })}
      </div>

      <span className="shrink-0 text-[11px] font-semibold opacity-85">
        {message.duration || '0:12'}
      </span>
    </div>
  )
}

export default function ChatWindow({
  conversation,
  currentSender,
  draft,
  onDraftChange,
  onSendMessage,
  onToggleReaction,
  onDeleteMessage,
  isTyping,
  typingLabel,
  onBackMobile,
  showInfoPanel,
  onToggleInfoPanel,
  onPreviewImage,
  onNotify,
  canReply,
}) {
  const [replyTo, setReplyTo] = useState(null)
  const [reactionPickerFor, setReactionPickerFor] = useState(null)
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const [showQuickReplies, setShowQuickReplies] = useState(true)
  const [searchOpen, setSearchOpen] = useState(false)
  const [inChatQuery, setInChatQuery] = useState('')
  const [matchCursor, setMatchCursor] = useState(0)
  const [pendingAttachment, setPendingAttachment] = useState(null)
  const [isRecording, setIsRecording] = useState(false)
  const [recordSeconds, setRecordSeconds] = useState(0)
  const [playingVoiceId, setPlayingVoiceId] = useState(null)

  const threadEndRef = useRef(null)
  const threadScrollRef = useRef(null)
  const hasScrolledRef = useRef(false)
  const textareaRef = useRef(null)
  const fileInputRef = useRef(null)
  const emojiRef = useRef(null)
  const msgRefs = useRef({})

  useEffect(() => {
    if (inChatQuery) return
    const container = threadScrollRef.current
    if (!container) return
    if (!hasScrolledRef.current) {
      container.scrollTop = container.scrollHeight
      hasScrolledRef.current = true
      return
    }
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [conversation?.messages.length, isTyping, inChatQuery])

  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    const nextHeight = Math.min(el.scrollHeight, 120)
    el.style.height = `${nextHeight}px`
    el.style.overflowY = el.scrollHeight > 120 ? 'auto' : 'hidden'
  }, [draft])

  useEffect(() => {
    const handleClick = (e) => {
      if (emojiRef.current && !emojiRef.current.contains(e.target)) {
        setShowEmojiPicker(false)
      }
      if (
        !e.target.closest('[data-reaction-popover]') &&
        !e.target.closest('[data-reaction-trigger]')
      ) {
        setReactionPickerFor(null)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  useEffect(() => {
    if (!isRecording) return undefined
    const id = window.setInterval(() => {
      setRecordSeconds((s) => s + 1)
    }, 1000)
    return () => window.clearInterval(id)
  }, [isRecording])

  const matchedIds = useMemo(() => {
    if (!conversation || !inChatQuery.trim()) return []
    const q = inChatQuery.trim().toLowerCase()
    return conversation.messages
      .filter((m) => m.text && m.text.toLowerCase().includes(q))
      .map((m) => m.id)
  }, [conversation, inChatQuery])

  useEffect(() => {
    if (matchedIds.length > 0) {
      const targetId = matchedIds[matchCursor % matchedIds.length]
      msgRefs.current[targetId]?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      })
    }
  }, [matchedIds, matchCursor])

  if (!conversation) {
    return (
      <section className="flex flex-1 items-center justify-center bg-[#F4F6FA] p-8 dark:bg-slate-900/60">
        <div className="max-w-xs text-center">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#00B074]/12 text-[#00B074]">
            <MessageSquare className="h-8 w-8" />
          </div>
          <h3 className="text-lg font-bold text-[#464255] dark:text-white">
            Suhbatni tanlang
          </h3>
          <p className="mt-1 text-sm text-[#A3A3A3] dark:text-slate-400">
            Xodim, sotuvchi yoki guruhni tanlab muloqotni boshlang.
          </p>
        </div>
      </section>
    )
  }

  const isGroup = conversation.type === 'group'
  const quickReplies =
    conversation.isVendor || conversation.hasVendors
      ? VENDOR_QUICK_REPLIES
      : STAFF_QUICK_REPLIES

  const handleSubmit = (e) => {
    if (e) e.preventDefault()
    if (!canReply) return

    const replyMeta = replyTo
      ? {
          id: replyTo.id,
          sender: replyTo.sender,
          senderName: replyTo.senderName || conversation.name,
          text: replyTo.text || replyTo.imageCaption || 'Biriktirma',
        }
      : null

    if (pendingAttachment) {
      onSendMessage({
        type: pendingAttachment.type,
        text: draft.trim(),
        imageUrl: pendingAttachment.url,
        imageCaption: pendingAttachment.name,
        fileName: pendingAttachment.name,
        fileSize: pendingAttachment.size,
        replyTo: replyMeta,
      })
      setPendingAttachment(null)
      onDraftChange('')
      setReplyTo(null)
      return
    }

    const trimmed = draft.trim()
    if (!trimmed) return

    onSendMessage({
      type: 'text',
      text: trimmed,
      replyTo: replyMeta,
    })
    onDraftChange('')
    setReplyTo(null)
    setShowEmojiPicker(false)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const handleFilePick = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const sizeLabel =
      file.size < 1024 * 1024
        ? `${Math.max(1, Math.round(file.size / 1024))} KB`
        : `${(file.size / (1024 * 1024)).toFixed(1)} MB`

    if (file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = () => {
        setPendingAttachment({
          type: 'image',
          url: String(reader.result),
          name: file.name,
          size: sizeLabel,
        })
      }
      reader.readAsDataURL(file)
    } else {
      setPendingAttachment({
        type: 'file',
        url: '',
        name: file.name,
        size: sizeLabel,
      })
    }
    e.target.value = ''
  }

  const handleVoiceToggle = () => {
    if (!canReply) return
    if (!isRecording) {
      setIsRecording(true)
      setRecordSeconds(0)
      return
    }
    const mins = Math.floor(recordSeconds / 60)
    const secs = String(Math.max(1, recordSeconds % 60)).padStart(2, '0')
    setIsRecording(false)
    onSendMessage({
      type: 'voice',
      text: 'Ovozli xabar',
      duration: `${mins}:${secs}`,
      replyTo: replyTo
        ? {
            id: replyTo.id,
            sender: replyTo.sender,
            senderName: replyTo.senderName || conversation.name,
            text: replyTo.text || 'Biriktirma',
          }
        : null,
    })
    setReplyTo(null)
    setRecordSeconds(0)
    onNotify('Ovozli xabar yuborildi')
  }

  const handleCopyText = (text) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {})
    }
    onNotify('Xabar nusxalandi')
  }

  const togglePlayVoice = (id) => {
    setPlayingVoiceId((prev) => (prev === id ? null : id))
  }

  const messageNodes = []
  let lastDateLabel = ''
  let prevSenderKey = null

  conversation.messages.forEach((msg, index) => {
    const label = formatDateDivider(msg.timestamp)
    const newDay = label !== lastDateLabel
    if (newDay) {
      lastDateLabel = label
      prevSenderKey = null
      messageNodes.push(
        <div
          key={`date-${label}-${index}`}
          className="my-2 flex justify-center"
        >
          <span className="rounded-full border border-slate-200/80 bg-white/90 px-3 py-0.5 text-[11px] font-semibold text-slate-500 shadow-xs backdrop-blur-xs dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-400">
            {label}
          </span>
        </div>
      )
    }

    const isMine = msg.senderId
      ? msg.senderId === currentSender?.id
      : msg.sender === 'me'
    const senderKey = msg.senderId ? `u-${msg.senderId}` : msg.sender
    const isGroupedWithPrev = !newDay && prevSenderKey === senderKey
    prevSenderKey = senderKey

    const displaySenderName =
      msg.senderName || (isMine ? currentSender?.name : conversation.name)
    const displaySenderRole =
      msg.senderRole || (isMine ? currentSender?.role : conversation.role)
    const displaySenderColor =
      msg.senderColor ||
      (isMine ? currentSender?.avatarColor : conversation.avatarColor)

    const reactionEntries = Object.entries(msg.reactions || {}).filter(
      ([, count]) => count > 0
    )
    const isActiveMatch =
      matchedIds.length > 0 &&
      matchedIds[matchCursor % matchedIds.length] === msg.id

    const showHeader = !isGroupedWithPrev && (isGroup || (!isMine && conversation.isVendor))

    messageNodes.push(
      <div
        key={msg.id}
        ref={(el) => {
          msgRefs.current[msg.id] = el
        }}
        className={`flex items-start gap-2.5 ${isGroupedWithPrev ? 'mt-1' : 'mt-3.5'} ${
          isMine ? 'justify-end' : 'justify-start'
        }`}
      >
        {!isMine && (
          <div className="w-8 shrink-0">
            {!isGroupedWithPrev && (
              <SenderAvatar
                name={displaySenderName}
                role={displaySenderRole}
                color={displaySenderColor}
                size={32}
              />
            )}
          </div>
        )}

        <div
          className={`flex max-w-[82%] flex-col sm:max-w-[74%] ${
            isMine ? 'items-end' : 'items-start'
          }`}
        >
          <div
            className={`group relative flex items-center gap-1.5 ${
              isMine ? 'flex-row-reverse' : 'flex-row'
            }`}
          >
            <div
              className={`rounded-2xl px-3.5 py-2 shadow-xs ${
                isMine
                  ? 'rounded-br-md bg-[#00B074] text-white'
                  : 'rounded-bl-md border border-slate-200/75 bg-white text-[#343140] dark:border-slate-700/80 dark:bg-slate-800 dark:text-slate-100'
              } ${isActiveMatch ? 'ring-2 ring-amber-400' : ''}`}
            >
              {showHeader && displaySenderName && (
                <div className="mb-1 flex flex-wrap items-center gap-1.5">
                  <span
                    className={`text-[12px] font-bold leading-tight ${
                      isMine ? 'text-white' : 'text-[#343140] dark:text-white'
                    }`}
                  >
                    {isMine ? `${displaySenderName} (Siz)` : displaySenderName}
                  </span>
                  {displaySenderRole && (
                    <span
                      className={`rounded-md px-1.5 py-[1px] text-[9.5px] font-bold leading-none ${
                        isMine
                          ? 'bg-white/20 text-white'
                          : getRoleBadgeClass(displaySenderRole)
                      }`}
                    >
                      {displaySenderRole}
                    </span>
                  )}
                </div>
              )}

              {msg.replyTo && (
                <div
                  className={`mb-1.5 rounded-lg border-l-[3px] px-2.5 py-1 text-xs ${
                    isMine
                      ? 'border-white/80 bg-white/15'
                      : 'border-[#00B074] bg-slate-50 dark:bg-slate-900/60'
                  }`}
                >
                  <p className="font-bold">
                    {msg.replyTo.senderName ||
                      (msg.replyTo.sender === 'me' ? 'Siz' : conversation.name)}
                  </p>
                  <p className="max-w-[260px] truncate opacity-85">
                    {msg.replyTo.text}
                  </p>
                </div>
              )}

              {msg.type === 'image' && msg.imageUrl && (
                <div className="mb-1.5 space-y-1">
                  <img
                    src={msg.imageUrl}
                    alt={msg.imageCaption || 'Rasm'}
                    onClick={() =>
                      onPreviewImage({
                        url: msg.imageUrl,
                        caption: msg.imageCaption || msg.text || 'Yuborilgan rasm',
                      })
                    }
                    className="block w-[290px] max-w-full cursor-zoom-in rounded-xl transition hover:opacity-95"
                  />
                  {msg.imageCaption && (
                    <p className="text-[11.5px] font-semibold opacity-90">
                      {msg.imageCaption}
                    </p>
                  )}
                </div>
              )}

              {msg.type === 'file' && (
                <div
                  className={`mb-1 flex items-center gap-2.5 rounded-xl px-2.5 py-2 ${
                    isMine
                      ? 'bg-white/15'
                      : 'bg-slate-50 dark:bg-slate-900/60'
                  }`}
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/25">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div className="text-xs">
                    <p className="font-bold">{msg.fileName}</p>
                    <p className="opacity-75">{msg.fileSize || 'Hujjat'}</p>
                  </div>
                </div>
              )}

              {msg.type === 'order' && msg.orderSnapshot && (
                <div className="mb-1 min-w-[245px] rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-3 text-[#464255] dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100">
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                      <ShoppingBag className="h-3.5 w-3.5 text-[#00B074]" />
                      {msg.orderSnapshot.id}
                    </span>
                    <StatusBadge status={msg.orderSnapshot.status} />
                  </div>
                  <p className="mb-2 text-xs text-slate-500 dark:text-slate-400">
                    {msg.orderSnapshot.summary}
                  </p>
                  <div className="flex items-center justify-between border-t border-slate-200/80 pt-2 dark:border-slate-700">
                    <strong className="text-sm">
                      {formatCurrency(msg.orderSnapshot.total)}
                    </strong>
                    <button
                      type="button"
                      onClick={() => {
                        if (!showInfoPanel) onToggleInfoPanel()
                        onNotify(`${msg.orderSnapshot.id} tafsiloti ochildi`)
                      }}
                      className="rounded-lg bg-[#00B074]/12 px-2.5 py-1 text-xs font-bold text-[#00B074] transition hover:bg-[#00B074]/20 cursor-pointer"
                    >
                      Ko'rish
                    </button>
                  </div>
                </div>
              )}

              {msg.type === 'voice' && (
                <VoiceNotePlayer
                  message={msg}
                  isMine={isMine}
                  isPlaying={playingVoiceId === msg.id}
                  onToggle={togglePlayVoice}
                />
              )}

              {msg.type !== 'voice' && msg.type !== 'order' && msg.text && (
                <p className="whitespace-pre-wrap break-words text-[13.8px] leading-[1.48]">
                  {highlightMatch(msg.text, inChatQuery.trim())}
                </p>
              )}

              <div className="mt-1 flex items-center justify-end gap-1 text-[10.5px] opacity-75">
                <span>{formatTime(msg.timestamp)}</span>
                {isMine &&
                  (msg.status === 'sent' ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <CheckCheck
                      className={`h-3.5 w-3.5 ${
                        msg.status === 'read' ? 'text-emerald-100' : ''
                      }`}
                    />
                  ))}
              </div>
            </div>

            {/* Hover action toolbar */}
            <div className="flex items-center gap-1 opacity-0 transition group-hover:opacity-100 focus-within:opacity-100">
              <button
                type="button"
                data-reaction-trigger
                title="Reaksiya"
                aria-label="Reaksiya qo'shish"
                onClick={() =>
                  setReactionPickerFor((prev) =>
                    prev === msg.id ? null : msg.id
                  )
                }
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 shadow-xs transition hover:border-[#00B074] hover:text-[#00B074] cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                <Smile className="h-3.5 w-3.5" />
              </button>
              {canReply && (
                <button
                  type="button"
                  title="Javob berish"
                  aria-label="Javob berish"
                  onClick={() => {
                    setReplyTo(msg)
                    textareaRef.current?.focus()
                  }}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 shadow-xs transition hover:border-[#00B074] hover:text-[#00B074] cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  <Reply className="h-3.5 w-3.5" />
                </button>
              )}
              {msg.text && (
                <button
                  type="button"
                  title="Nusxalash"
                  aria-label="Nusxalash"
                  onClick={() => handleCopyText(msg.text)}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 shadow-xs transition hover:border-[#00B074] hover:text-[#00B074] cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
              )}
              {isMine && canReply && (
                <button
                  type="button"
                  title="O'chirish"
                  aria-label="O'chirish"
                  onClick={() => onDeleteMessage(msg.id)}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 shadow-xs transition hover:border-[#FF5B5B] hover:text-[#FF5B5B] cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {reactionPickerFor === msg.id && (
              <div
                data-reaction-popover
                className={`absolute bottom-[calc(100%+6px)] z-20 flex items-center gap-0.5 rounded-full border border-slate-200 bg-white px-2 py-1 shadow-xl dark:border-slate-700 dark:bg-slate-800 ${
                  isMine ? 'right-0' : 'left-0'
                }`}
              >
                {REACTION_CHOICES.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => {
                      onToggleReaction(msg.id, emoji)
                      setReactionPickerFor(null)
                    }}
                    className="flex h-7 w-7 items-center justify-center rounded-full text-base transition hover:scale-125 hover:bg-slate-100 cursor-pointer dark:hover:bg-slate-700"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>

          {reactionEntries.length > 0 && (
            <div className="mt-1 flex flex-wrap gap-1">
              {reactionEntries.map(([emoji, count]) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => onToggleReaction(msg.id, emoji)}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200/80 bg-white px-2 py-0.5 text-xs shadow-xs transition hover:border-[#00B074] cursor-pointer dark:border-slate-700 dark:bg-slate-800"
                >
                  <span>{emoji}</span>
                  <span className="font-semibold text-slate-600 dark:text-slate-300">
                    {count}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    )
  })

  return (
    <section
      className="flex h-full min-h-0 min-w-0 flex-1 flex-col bg-[#F4F6FA] dark:bg-[#0F172A]"
      aria-label={`${conversation.name} bilan suhbat`}
    >
      {/* Header */}
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200/70 bg-white px-4 py-3 sm:px-5 dark:border-slate-700/80 dark:bg-slate-800/95">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onBackMobile}
            aria-label="Suhbatlarga qaytish"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 lg:hidden cursor-pointer dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <ConversationAvatar conversation={conversation} size={42} />

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="truncate text-[15.5px] font-extrabold text-[#464255] dark:text-white">
                {conversation.name}
              </h3>
              <span
                className={`hidden shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold sm:inline-flex ${getRoleBadgeClass(conversation.role)}`}
              >
                {conversation.role}
              </span>
            </div>
            <p className="truncate text-xs text-[#8E95A5] dark:text-slate-400">
              {isTyping ? (
                <span className="font-semibold text-[#00B074]">
                  {typingLabel || 'Yozmoqda...'}
                </span>
              ) : conversation.department ? (
                `${conversation.department} · ${conversation.shift || conversation.lastSeen}`
              ) : (
                conversation.lastSeen
              )}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            title="Ovozli qo'ng'iroq"
            aria-label="Ovozli qo'ng'iroq"
            onClick={() => onNotify(`${conversation.name}ga qo'ng'iroq qilinmoqda...`)}
            className="hidden h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-[#464255] sm:flex cursor-pointer dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <Phone className="h-[17px] w-[17px]" />
          </button>
          <button
            type="button"
            title="Video qo'ng'iroq"
            aria-label="Video qo'ng'iroq"
            onClick={() =>
              onNotify(`${conversation.name} bilan video aloqa boshlanmoqda...`)
            }
            className="hidden h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-[#464255] sm:flex cursor-pointer dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <Video className="h-[17px] w-[17px]" />
          </button>
          <button
            type="button"
            title="Suhbat ichida qidirish"
            aria-label="Suhbat ichida qidirish"
            onClick={() => {
              setSearchOpen((v) => !v)
              if (searchOpen) setInChatQuery('')
            }}
            className={`flex h-9 w-9 items-center justify-center rounded-xl transition cursor-pointer ${
              searchOpen
                ? 'bg-[#00B074]/12 text-[#00B074]'
                : 'text-slate-500 hover:bg-slate-100 hover:text-[#464255] dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            <Search className="h-[17px] w-[17px]" />
          </button>
          <button
            type="button"
            title="Tafsilotlar va a'zolar"
            aria-label="Tafsilotlar paneli"
            onClick={onToggleInfoPanel}
            className={`flex h-9 w-9 items-center justify-center rounded-xl transition cursor-pointer ${
              showInfoPanel
                ? 'bg-[#00B074]/12 text-[#00B074]'
                : 'text-slate-500 hover:bg-slate-100 hover:text-[#464255] dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            <Info className="h-[17px] w-[17px]" />
          </button>
        </div>
      </header>

      {/* In-chat search bar */}
      {searchOpen && (
        <div className="flex shrink-0 items-center gap-2 border-b border-slate-200/70 bg-white px-4 py-2 dark:border-slate-700/80 dark:bg-slate-800">
          <Search className="h-4 w-4 text-[#A3A3A3]" />
          <input
            type="text"
            autoFocus
            value={inChatQuery}
            onChange={(e) => {
              setInChatQuery(e.target.value)
              setMatchCursor(0)
            }}
            placeholder="Ushbu suhbatdan xabar qidirish..."
            className="flex-1 bg-transparent text-sm text-[#464255] outline-none dark:text-slate-100"
          />
          {inChatQuery && (
            <span className="text-xs font-semibold text-slate-500">
              {matchedIds.length === 0
                ? '0 ta'
                : `${(matchCursor % matchedIds.length) + 1}/${matchedIds.length}`}
            </span>
          )}
          <button
            type="button"
            disabled={matchedIds.length === 0}
            onClick={() =>
              setMatchCursor((c) => (c - 1 + matchedIds.length) % matchedIds.length)
            }
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-40 cursor-pointer dark:hover:bg-slate-700"
            aria-label="Oldingi natija"
          >
            <ChevronUp className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={matchedIds.length === 0}
            onClick={() => setMatchCursor((c) => (c + 1) % matchedIds.length)}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-40 cursor-pointer dark:hover:bg-slate-700"
            aria-label="Keyingi natija"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setSearchOpen(false)
              setInChatQuery('')
            }}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer dark:hover:bg-slate-700"
            aria-label="Qidiruvni yopish"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Subtle dotted messenger canvas */}
      <div
        ref={threadScrollRef}
        className="flex-1 overflow-y-auto bg-[radial-gradient(rgba(100,116,139,0.14)_1px,transparent_1px)] [background-size:20px_20px] px-4 py-4 [scrollbar-width:thin] [scrollbar-color:rgba(148,163,184,0.45)_transparent] sm:px-6 dark:bg-[radial-gradient(rgba(148,163,184,0.1)_1px,transparent_1px)] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300/70 dark:[&::-webkit-scrollbar-thumb]:bg-slate-600/70"
      >
        <div className="mx-auto flex max-w-4xl flex-col">
          {messageNodes}

          {isTyping && (
            <div className="mt-3 flex items-end gap-2">
              <ConversationAvatar conversation={conversation} size={32} />
              <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-slate-200/80 bg-white px-4 py-2.5 shadow-xs dark:border-slate-700 dark:bg-slate-800">
                <div className="flex items-center gap-1">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[#00B074] [animation-delay:-0.2s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[#00B074] [animation-delay:-0.1s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[#00B074]" />
                </div>
                {typingLabel && (
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {typingLabel}
                  </span>
                )}
              </div>
            </div>
          )}

          <div ref={threadEndRef} />
        </div>
      </div>

      {/* Quick replies */}
      {canReply && showQuickReplies && (
        <div className="flex shrink-0 items-center gap-2 border-t border-slate-200/70 bg-white px-4 py-2 dark:border-slate-700/80 dark:bg-slate-800/95">
          <span className="inline-flex shrink-0 items-center gap-1 text-[10.5px] font-extrabold uppercase tracking-wider text-[#00B074]">
            <Zap className="h-3.5 w-3.5" />
            Tez
          </span>
          <div className="flex flex-1 gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {quickReplies.map((qr) => (
              <button
                key={qr}
                type="button"
                onClick={() => {
                  onDraftChange(qr)
                  textareaRef.current?.focus()
                }}
                className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 transition hover:border-[#00B074] hover:bg-[#00B074]/10 hover:text-[#00B074] cursor-pointer dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300"
              >
                {qr}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowQuickReplies(false)}
            aria-label="Tezkor javoblarni yashirish"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[#A3A3A3] hover:bg-slate-100 cursor-pointer dark:hover:bg-slate-700"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Reply quote preview */}
      {replyTo && (
        <div className="flex shrink-0 items-center gap-2.5 border-t border-slate-200/70 bg-white px-4 py-2 dark:border-slate-700/80 dark:bg-slate-800">
          <span className="h-8 w-1 rounded-full bg-[#00B074]" />
          <div className="min-w-0 flex-1 text-xs">
            <p className="font-bold text-[#464255] dark:text-white">
              {replyTo.senderName || conversation.name}ga javob
            </p>
            <p className="truncate text-slate-500 dark:text-slate-400">
              {replyTo.text || replyTo.imageCaption || 'Biriktirma'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setReplyTo(null)}
            aria-label="Javobni bekor qilish"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer dark:hover:bg-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Pending attachment */}
      {pendingAttachment && (
        <div className="flex shrink-0 items-center gap-3 border-t border-slate-200/70 bg-white px-4 py-2 dark:border-slate-700/80 dark:bg-slate-800">
          {pendingAttachment.type === 'image' ? (
            <img
              src={pendingAttachment.url}
              alt={pendingAttachment.name}
              className="h-10 w-10 rounded-lg border border-slate-200 object-cover dark:border-slate-700"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#00B074]/12 text-[#00B074]">
              <FileText className="h-5 w-5" />
            </div>
          )}
          <div className="min-w-0 flex-1 text-xs">
            <p className="truncate font-bold text-[#464255] dark:text-white">
              {pendingAttachment.name}
            </p>
            <p className="text-slate-500">
              {pendingAttachment.size} · Yuborishga tayyor
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPendingAttachment(null)}
            aria-label="Biriktirmani olib tashlash"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer dark:hover:bg-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Composer */}
      {canReply ? (
        <form
          onSubmit={handleSubmit}
          className="relative flex shrink-0 items-end gap-2 border-t border-slate-200/70 bg-white px-3 py-3 sm:px-4 dark:border-slate-700/80 dark:bg-slate-800/95"
        >
          <input
            ref={fileInputRef}
            type="file"
            hidden
            accept="image/*,.pdf,.doc,.docx,.txt"
            onChange={handleFilePick}
          />

          <div className="relative flex items-center gap-0.5" ref={emojiRef}>
            <button
              type="button"
              onClick={() => setShowEmojiPicker((v) => !v)}
              aria-label="Emoji tanlash"
              className={`flex h-9 w-9 items-center justify-center rounded-xl transition cursor-pointer ${
                showEmojiPicker
                  ? 'bg-[#00B074]/12 text-[#00B074]'
                  : 'text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              <Smile className="h-5 w-5" />
            </button>

            {showEmojiPicker && (
              <div className="absolute bottom-[calc(100%+12px)] left-0 z-30 max-h-72 w-72 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl dark:border-slate-700 dark:bg-slate-800">
                {EMOJI_GROUPS.map((group) => (
                  <div key={group.label} className="mb-2.5 last:mb-0">
                    <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3]">
                      {group.label}
                    </p>
                    <div className="grid grid-cols-6 gap-1">
                      {group.emojis.map((emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => {
                            onDraftChange(`${draft}${emoji}`)
                            textareaRef.current?.focus()
                          }}
                          className="flex h-9 items-center justify-center rounded-lg text-lg transition hover:scale-110 hover:bg-slate-100 cursor-pointer dark:hover:bg-slate-700"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Rasm yoki fayl biriktirish"
              className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 cursor-pointer dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <Paperclip className="h-5 w-5" />
            </button>

            {!showQuickReplies && (
              <button
                type="button"
                onClick={() => setShowQuickReplies(true)}
                title="Tezkor javoblar"
                aria-label="Tezkor javoblarni ko'rsatish"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 cursor-pointer dark:text-slate-300 dark:hover:bg-slate-700"
              >
                <Zap className="h-4 w-4" />
              </button>
            )}
          </div>

          {isRecording ? (
            <div className="flex h-10 flex-1 items-center gap-2.5 rounded-xl bg-[#FF5B5B]/12 px-3.5 text-sm font-semibold text-[#FF5B5B]">
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#FF5B5B]" />
              <span>
                Yozilmoqda... {Math.floor(recordSeconds / 60)}:
                {String(recordSeconds % 60).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => {
                  setIsRecording(false)
                  setRecordSeconds(0)
                }}
                className="ml-auto text-xs font-bold text-[#464255] cursor-pointer dark:text-slate-200"
              >
                Bekor
              </button>
            </div>
          ) : (
            <textarea
              ref={textareaRef}
              rows={1}
              value={draft}
              onChange={(e) => onDraftChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`${currentSender?.name?.split(' ')[0] || 'Siz'} nomidan xabar yozing...`}
              className="max-h-28 min-h-[40px] flex-1 resize-none overflow-hidden rounded-xl border border-slate-200 bg-[#F4F6FA] px-3.5 py-2 text-sm leading-[22px] text-[#464255] transition focus:border-[#00B074] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00B074]/20 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100 dark:focus:bg-slate-900"
            />
          )}

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleVoiceToggle}
              aria-label={
                isRecording ? 'Ovozli xabarni yuborish' : 'Ovozli xabar yozish'
              }
              className={`flex h-9 w-9 items-center justify-center rounded-xl transition cursor-pointer ${
                isRecording
                  ? 'bg-[#FF5B5B]/15 text-[#FF5B5B]'
                  : 'text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {isRecording ? (
                <Square className="h-4 w-4 fill-current" />
              ) : (
                <Mic className="h-4 w-4" />
              )}
            </button>

            <button
              type="submit"
              disabled={!isRecording && !draft.trim() && !pendingAttachment}
              onClick={(e) => {
                if (isRecording) {
                  e.preventDefault()
                  handleVoiceToggle()
                }
              }}
              aria-label="Xabar yuborish"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#00B074] text-white shadow-sm shadow-[#00B074]/25 transition hover:bg-[#009662] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </form>
      ) : (
        <div className="border-t border-slate-100 bg-slate-50 px-4 py-3 text-center text-xs font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
          Sizda xabar yuborish ruxsati (<code>chat.reply</code>) mavjud emas.
        </div>
      )}
    </section>
  )
}
