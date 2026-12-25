import { useState } from 'react'
import { MessageSquare, Pencil } from 'lucide-react'
import { Button, Card, StatusBadge } from '../ui'
import { formatDate, getInitials } from '../../lib/format'
import StarRating from './StarRating'

const AVATAR_BG = [
  'bg-[#00B074]',
  'bg-[#2D9CDB]',
  'bg-[#F7C604] text-[#464255]',
  'bg-[#FF5B5B]',
]

/**
 * Bitta mijoz sharhi kartasi: taom nomi, reyting, matn va admin javobi formasi.
 */
export default function ReviewCard({ review, canReply = true, onSaveReply }) {
  const [isReplying, setIsReplying] = useState(false)
  const [draftReply, setDraftReply] = useState(review.reply || '')
  const [saving, setSaving] = useState(false)
  const [replyError, setReplyError] = useState('')

  const customerName = review.user?.name || 'Mijoz'
  const foodName = review.food?.name || 'Taom'
  const categoryName = review.food?.category?.name || 'Menyu'
  const avatarColor = AVATAR_BG[(Number(review.id) || 0) % AVATAR_BG.length]

  const handleOpenReply = () => {
    setDraftReply(review.reply || '')
    setReplyError('')
    setIsReplying(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const trimmed = draftReply.trim()
    if (!trimmed) {
      setReplyError("Javob matni bo'sh bo'lmasligi kerak")
      return
    }

    setSaving(true)
    setReplyError('')
    try {
      await onSaveReply(review.id, trimmed)
      setIsReplying(false)
    } catch (err) {
      setReplyError(err?.message || "Javobni saqlashda xatolik yuz berdi")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card className="flex flex-col justify-between gap-4">
      <div className="space-y-3.5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white ${avatarColor}`}
              aria-hidden="true"
            >
              {getInitials(customerName)}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-[#464255] dark:text-slate-100">
                  {customerName}
                </h3>
                <StatusBadge
                  tone={review.reply ? 'success' : 'warning'}
                  label={review.reply ? 'Javob berilgan' : 'Javob kutilmoqda'}
                />
              </div>
              <p className="mt-0.5 text-xs text-[#A3A3A3] dark:text-slate-400">
                Buyurtma #{review.orderId} · {formatDate(review.createdAt)}
              </p>
            </div>
          </div>

          <StarRating rating={review.rating} size={15} showValue />
        </div>

        <div className="flex flex-wrap gap-2">
          <StatusBadge tone="info" label={foodName} />
          <StatusBadge tone="neutral" label={categoryName} />
        </div>

        <p className="text-sm leading-relaxed text-[#464255] dark:text-slate-200">
          {review.text}
        </p>

        {review.reply && !isReplying && (
          <div className="rounded-xl border-l-4 border-[#00B074] bg-[#F3F2F7] p-3 dark:bg-slate-900/60">
            <div className="mb-1 flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#00B074]">
                Sedap jamoasi javobi
              </span>
              {canReply && (
                <button
                  type="button"
                  onClick={handleOpenReply}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#00B074] hover:underline cursor-pointer"
                >
                  <Pencil className="h-3 w-3" />
                  Tahrirlash
                </button>
              )}
            </div>
            <p className="text-sm text-[#464255] dark:text-slate-200">
              {review.reply}
            </p>
          </div>
        )}

        {isReplying && (
          <form onSubmit={handleSubmit} className="space-y-2.5">
            <textarea
              rows={3}
              value={draftReply}
              onChange={(e) => setDraftReply(e.target.value)}
              placeholder="Mijozga samimiy javob yozing..."
              aria-label="Sharhga javob matni"
              className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-[#464255] placeholder-[#A3A3A3] transition focus:border-[#00B074] focus:outline-none focus:ring-2 focus:ring-[#00B074]/20 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100 dark:placeholder-slate-500"
            />
            {replyError && (
              <p className="text-xs font-medium text-[#FF5B5B]">{replyError}</p>
            )}
            <div className="flex justify-end gap-2">
              <Button
                variant="ghost"
                size="sm"
                disabled={saving}
                onClick={() => setIsReplying(false)}
              >
                Bekor qilish
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                loading={saving}
              >
                Saqlash
              </Button>
            </div>
          </form>
        )}
      </div>

      {!review.reply && !isReplying && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-700/70">
          <span className="text-xs text-[#A3A3A3] dark:text-slate-400">
            Jamoa javobi kutilmoqda
          </span>
          {canReply && (
            <Button variant="secondary" size="sm" onClick={handleOpenReply}>
              <MessageSquare className="h-3.5 w-3.5" />
              Javob berish
            </Button>
          )}
        </div>
      )}
    </Card>
  )
}
