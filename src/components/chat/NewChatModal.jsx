import { useState } from 'react'
import { Check, Plus, Store, Users, X } from 'lucide-react'
import { getInitials } from '../../lib/format'
import { Button } from '../ui'
import { getRoleBadgeClass } from './chatUtils'

export default function NewChatModal({
  staffDirectory,
  vendorsDirectory,
  currentSenderId,
  onClose,
  onOpenDirectChat,
  onCreateGroup,
}) {
  const [mode, setMode] = useState('staff')
  const [groupName, setGroupName] = useState('')
  const [groupDesc, setGroupDesc] = useState('')
  const [selectedIds, setSelectedIds] = useState(() => {
    const firstStaff = staffDirectory.find((s) => s.id !== currentSenderId)
    const firstVendor = vendorsDirectory[0]
    return [firstStaff?.id, firstVendor?.id].filter(Boolean)
  })
  const [firstMessage, setFirstMessage] = useState('')

  const colleagues = staffDirectory.filter((s) => s.id !== currentSenderId)
  const vendors = vendorsDirectory.filter((v) => v.id !== currentSenderId)
  const allPickable = [...colleagues, ...vendors]

  const toggleMember = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const handleCreateGroup = (e) => {
    e.preventDefault()
    if (!groupName.trim() || selectedIds.length === 0) return
    const memberIds = Array.from(new Set([currentSenderId, ...selectedIds]))
    const hasVendors = memberIds.some((id) =>
      vendorsDirectory.some((v) => v.id === id)
    )
    onCreateGroup({
      name: groupName.trim(),
      description:
        groupDesc.trim() ||
        (hasVendors ? 'Xodimlar va sotuvchilar guruhi' : 'Ichki ishchi guruh'),
      memberIds,
      hasVendors,
      firstMessage: firstMessage.trim(),
    })
  }

  const renderPersonButton = (person) => {
    const [c1, c2] = person.avatarColor
    return (
      <button
        key={person.id}
        type="button"
        onClick={() => {
          onOpenDirectChat(person)
          onClose()
        }}
        className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-[#F7F9FC] px-3 py-2.5 text-left transition hover:border-[#00B074] hover:bg-[#00B074]/10 cursor-pointer dark:border-slate-700 dark:bg-slate-900/60"
      >
        <div
          className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white"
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
            className={`absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-white dark:border-slate-900 ${
              person.status === 'online'
                ? 'bg-emerald-500'
                : person.status === 'away'
                  ? 'bg-amber-400'
                  : 'bg-slate-400'
            }`}
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-[#464255] dark:text-white">
            {person.name}
          </p>
          <div className="mt-0.5 flex items-center gap-1.5">
            <span
              className={`rounded-md px-1.5 py-[1px] text-[10px] font-bold leading-none ${getRoleBadgeClass(person.role)}`}
            >
              {person.role}
            </span>
            <span className="truncate text-xs text-slate-500">
              {person.department}
            </span>
          </div>
        </div>
        <Plus className="h-4 w-4 text-[#00B074]" />
      </button>
    )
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
            className="text-lg font-extrabold text-[#464255] dark:text-white"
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

        {/* 3 crisp tabs */}
        <div className="mb-4 grid grid-cols-3 gap-1 rounded-xl bg-[#F3F2F7] p-1 dark:bg-slate-900/60">
          <button
            type="button"
            onClick={() => setMode('staff')}
            className={`rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
              mode === 'staff'
                ? 'bg-white text-[#00B074] shadow-xs dark:bg-slate-800'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            Xodimlar
          </button>
          <button
            type="button"
            onClick={() => setMode('vendor')}
            className={`inline-flex items-center justify-center gap-1 rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
              mode === 'vendor'
                ? 'bg-white text-orange-600 shadow-xs dark:bg-slate-800 dark:text-orange-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Store className="h-3.5 w-3.5" />
            Sotuvchilar
          </button>
          <button
            type="button"
            onClick={() => setMode('group')}
            className={`inline-flex items-center justify-center gap-1 rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
              mode === 'group'
                ? 'bg-white text-[#00B074] shadow-xs dark:bg-slate-800'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            Guruh
          </button>
        </div>

        {mode === 'staff' && (
          <div className="space-y-1.5">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#A3A3A3]">
              Xodimlar ({colleagues.length})
            </p>
            {colleagues.map(renderPersonButton)}
          </div>
        )}

        {mode === 'vendor' && (
          <div className="space-y-1.5">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#A3A3A3]">
              Sotuvchilar va yetkazib beruvchilar ({vendors.length})
            </p>
            {vendors.map(renderPersonButton)}
          </div>
        )}

        {mode === 'group' && (
          <form onSubmit={handleCreateGroup} className="space-y-3">
            <label className="block space-y-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span>Guruh nomi</span>
              <input
                type="text"
                required
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="Masalan: Ertagalik zakazlar"
                className="h-9 w-full rounded-xl border border-slate-200 bg-[#F7F9FC] px-3 text-sm text-[#464255] focus:border-[#00B074] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100"
              />
            </label>

            <label className="block space-y-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span>Qisqa tavsif (ixtiyoriy)</span>
              <input
                type="text"
                value={groupDesc}
                onChange={(e) => setGroupDesc(e.target.value)}
                placeholder="Xodimlar va sotuvchilar kelishuvi"
                className="h-9 w-full rounded-xl border border-slate-200 bg-[#F7F9FC] px-3 text-sm text-[#464255] focus:border-[#00B074] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100"
              />
            </label>

            <div>
              <p className="mb-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                Xodimlar va sotuvchilarni tanlang ({selectedIds.length})
              </p>
              <div className="max-h-48 space-y-1 overflow-y-auto pr-1">
                {allPickable.map((person) => {
                  const checked = selectedIds.includes(person.id)
                  const [c1, c2] = person.avatarColor
                  return (
                    <button
                      key={person.id}
                      type="button"
                      onClick={() => toggleMember(person.id)}
                      className={`flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition cursor-pointer ${
                        checked
                          ? 'border-[#00B074] bg-[#00B074]/10'
                          : 'border-slate-200 bg-[#F7F9FC] dark:border-slate-700 dark:bg-slate-900/50'
                      }`}
                    >
                      <div
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold text-white"
                        style={{
                          background: `linear-gradient(135deg, ${c1}, ${c2})`,
                        }}
                      >
                        {person.isVendor ? (
                          <Store className="h-3.5 w-3.5" />
                        ) : (
                          getInitials(person.name)
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-[#464255] dark:text-white">
                          {person.name}
                        </p>
                        <p className="text-[10.5px] text-slate-500">
                          {person.role} · {person.department}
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
                placeholder="Assalomu alaykum!"
                className="w-full rounded-xl border border-slate-200 bg-[#F7F9FC] px-3 py-2 text-sm text-[#464255] focus:border-[#00B074] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100"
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
