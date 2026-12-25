import { useState } from 'react'
import { Check, Plus, Users, X } from 'lucide-react'
import { getInitials } from '../../lib/format'
import { Button } from '../ui'
import { getRoleBadgeClass } from './chatUtils'

export default function NewChatModal({
  staffDirectory,
  currentSenderId,
  onClose,
  onOpenStaffChat,
  onCreateGroup,
}) {
  const [mode, setMode] = useState('staff')
  const [groupName, setGroupName] = useState('')
  const [groupDesc, setGroupDesc] = useState('')
  const [selectedIds, setSelectedIds] = useState(() =>
    staffDirectory.filter((s) => s.id !== currentSenderId).slice(0, 2).map((s) => s.id)
  )
  const [firstMessage, setFirstMessage] = useState('')

  const colleagues = staffDirectory.filter((s) => s.id !== currentSenderId)

  const toggleMember = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const handleCreateGroup = (e) => {
    e.preventDefault()
    if (!groupName.trim() || selectedIds.length === 0) return
    const memberIds = Array.from(new Set([currentSenderId, ...selectedIds]))
    onCreateGroup({
      name: groupName.trim(),
      description: groupDesc.trim() || 'Ichki ishchi guruh',
      memberIds,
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

        {/* Mode switch */}
        <div className="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-[#F3F2F7] p-1 dark:bg-slate-900/60">
          <button
            type="button"
            onClick={() => setMode('staff')}
            className={`rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
              mode === 'staff'
                ? 'bg-white text-[#00B074] shadow-xs dark:bg-slate-800'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            Xodim bilan chat
          </button>
          <button
            type="button"
            onClick={() => setMode('group')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
              mode === 'group'
                ? 'bg-white text-[#00B074] shadow-xs dark:bg-slate-800'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            Guruh yaratish
          </button>
        </div>

        {mode === 'staff' ? (
          <div className="space-y-1.5">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#A3A3A3]">
              Xodimlar ro'yxati ({colleagues.length})
            </p>
            {colleagues.map((staff) => {
              const [c1, c2] = staff.avatarColor
              return (
                <button
                  key={staff.id}
                  type="button"
                  onClick={() => {
                    onOpenStaffChat(staff)
                    onClose()
                  }}
                  className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-[#F7F8FB] px-3 py-2.5 text-left transition hover:border-[#00B074] hover:bg-[#00B074]/10 cursor-pointer dark:border-slate-700 dark:bg-slate-900/60"
                >
                  <div
                    className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                    style={{
                      background: `linear-gradient(135deg, ${c1}, ${c2})`,
                    }}
                  >
                    {getInitials(staff.name)}
                    <span
                      className={`absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-white dark:border-slate-900 ${
                        staff.status === 'online'
                          ? 'bg-[#00B074]'
                          : staff.status === 'away'
                            ? 'bg-[#F7C604]'
                            : 'bg-slate-400'
                      }`}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-[#464255] dark:text-white">
                      {staff.name}
                    </p>
                    <div className="mt-0.5 flex items-center gap-1.5">
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none ${getRoleBadgeClass(staff.role)}`}
                      >
                        {staff.role}
                      </span>
                      <span className="truncate text-xs text-slate-500">
                        {staff.department}
                      </span>
                    </div>
                  </div>
                  <Plus className="h-4 w-4 text-[#00B074]" />
                </button>
              )
            })}
          </div>
        ) : (
          <form onSubmit={handleCreateGroup} className="space-y-3">
            <label className="block space-y-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span>Guruh nomi</span>
              <input
                type="text"
                required
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="Masalan: Kechki smena"
                className="h-9 w-full rounded-xl border border-slate-200 bg-[#F7F8FB] px-3 text-sm text-[#464255] focus:border-[#00B074] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100"
              />
            </label>

            <label className="block space-y-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span>Qisqa tavsif (ixtiyoriy)</span>
              <input
                type="text"
                value={groupDesc}
                onChange={(e) => setGroupDesc(e.target.value)}
                placeholder="Masalan: Buyurtma va yetkazish coordination"
                className="h-9 w-full rounded-xl border border-slate-200 bg-[#F7F8FB] px-3 text-sm text-[#464255] focus:border-[#00B074] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100"
              />
            </label>

            <div>
              <p className="mb-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                Xodimlarni tanlang ({selectedIds.length})
              </p>
              <div className="max-h-44 space-y-1 overflow-y-auto pr-1">
                {colleagues.map((staff) => {
                  const checked = selectedIds.includes(staff.id)
                  const [c1, c2] = staff.avatarColor
                  return (
                    <button
                      key={staff.id}
                      type="button"
                      onClick={() => toggleMember(staff.id)}
                      className={`flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition cursor-pointer ${
                        checked
                          ? 'border-[#00B074] bg-[#00B074]/10'
                          : 'border-slate-200 bg-[#F7F8FB] dark:border-slate-700 dark:bg-slate-900/50'
                      }`}
                    >
                      <div
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
                        style={{
                          background: `linear-gradient(135deg, ${c1}, ${c2})`,
                        }}
                      >
                        {getInitials(staff.name)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-[#464255] dark:text-white">
                          {staff.name}
                        </p>
                        <p className="text-[10.5px] text-slate-500">
                          {staff.role} · {staff.department}
                        </p>
                      </div>
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                          checked
                            ? 'border-[#00B074] bg-[#00B074] text-white'
                            : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800'
                        }`}
                      >
                        {checked && <Check className="h-3.5 w-3.5" />}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            <label className="block space-y-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span>Birinchi xabar (ixtiyoriy)</span>
              <textarea
                rows={2}
                value={firstMessage}
                onChange={(e) => setFirstMessage(e.target.value)}
                placeholder="Assalomu alaykum hammaga!"
                className="w-full rounded-xl border border-slate-200 bg-[#F7F8FB] px-3 py-2 text-sm text-[#464255] focus:border-[#00B074] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100"
              />
            </label>

            <div className="flex justify-end gap-2 pt-1">
              <Button variant="outline" size="sm" onClick={onClose}>
                Bekor qilish
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={!groupName.trim() || selectedIds.length === 0}
              >
                Guruh yaratish
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
