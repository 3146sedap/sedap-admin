import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { getInitials } from '../../lib/format'
import { Button } from '../ui'
import { NEW_CONTACT_SUGGESTIONS } from './chatUtils'

export default function NewChatModal({ onClose, onCreate }) {
  const [name, setName] = useState('')
  const [role, setRole] = useState('Mijoz')
  const [orderId, setOrderId] = useState('#ORD-8435')
  const [phone, setPhone] = useState('+998 90 000 00 00')
  const [firstMessage, setFirstMessage] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!name.trim()) return
    onCreate({
      name: name.trim(),
      role,
      orderId: orderId.trim() || '#ORD-8435',
      phone: phone.trim() || '+998 90 000 00 00',
      email: `${name.trim().toLowerCase().replace(/\s+/g, '.')}@mail.uz`,
      location: "Toshkent, O'zbekiston",
      avatarColor:
        role === 'Kuryer' ? ['#2D9CDB', '#2563EB'] : ['#00B074', '#0F766E'],
      firstMessage: firstMessage.trim(),
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-chat-heading"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-700 dark:bg-slate-800"
      >
        <div className="mb-4 flex items-center justify-between">
          <h3
            id="new-chat-heading"
            className="text-lg font-bold text-[#464255] dark:text-white"
          >
            Yangi suhbat
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer dark:hover:bg-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#A3A3A3]">
          Tezkor tanlash
        </p>
        <div className="mb-4 space-y-1.5">
          {NEW_CONTACT_SUGGESTIONS.map((s) => (
            <button
              key={s.email}
              type="button"
              onClick={() =>
                onCreate({
                  ...s,
                  firstMessage: `Assalomu alaykum, ${s.name.split(' ')[0]}! ${s.orderId} buyurtma bo'yicha yozmoqdaman.`,
                })
              }
              className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-[#F7F8FB] px-3 py-2 text-left transition hover:border-[#00B074] hover:bg-[#00B074]/10 cursor-pointer dark:border-slate-700 dark:bg-slate-900/60"
            >
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                style={{
                  background: `linear-gradient(135deg, ${s.avatarColor[0]}, ${s.avatarColor[1]})`,
                }}
              >
                {getInitials(s.name)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-[#464255] dark:text-white">
                  {s.name}
                </p>
                <p className="text-xs text-slate-500">
                  {s.role} · {s.orderId}
                </p>
              </div>
              <Plus className="h-4 w-4 text-[#00B074]" />
            </button>
          ))}
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-3 border-t border-slate-100 pt-4 dark:border-slate-700"
        >
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#A3A3A3]">
            Yoki qo'lda yarating
          </p>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <label className="space-y-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span>To'liq ism</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Masalan: Sardor Ali"
                className="h-9 w-full rounded-xl border border-slate-200 bg-[#F7F8FB] px-3 text-sm text-[#464255] focus:border-[#00B074] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100"
              />
            </label>

            <label className="space-y-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span>Rol</span>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="h-9 w-full rounded-xl border border-slate-200 bg-[#F7F8FB] px-3 text-sm text-[#464255] focus:border-[#00B074] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100"
              >
                <option value="Mijoz">Mijoz</option>
                <option value="VIP">VIP</option>
                <option value="Kuryer">Kuryer</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <label className="space-y-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span>Buyurtma ID</span>
              <input
                type="text"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                className="h-9 w-full rounded-xl border border-slate-200 bg-[#F7F8FB] px-3 text-sm text-[#464255] focus:border-[#00B074] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100"
              />
            </label>

            <label className="space-y-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span>Telefon</span>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="h-9 w-full rounded-xl border border-slate-200 bg-[#F7F8FB] px-3 text-sm text-[#464255] focus:border-[#00B074] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100"
              />
            </label>
          </div>

          <label className="block space-y-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <span>Birinchi xabar (ixtiyoriy)</span>
            <textarea
              rows={2}
              value={firstMessage}
              onChange={(e) => setFirstMessage(e.target.value)}
              placeholder="Buyurtmangiz bo'yicha yozmoqdaman..."
              className="w-full rounded-xl border border-slate-200 bg-[#F7F8FB] px-3 py-2 text-sm text-[#464255] focus:border-[#00B074] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100"
            />
          </label>

          <div className="flex justify-end gap-2 pt-1">
            <Button variant="outline" size="sm" onClick={onClose}>
              Bekor qilish
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Suhbat boshlash
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
