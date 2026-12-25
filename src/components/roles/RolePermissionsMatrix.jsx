import { useMemo } from 'react'
import { Check, Lock } from 'lucide-react'

/**
 * Ruxsatlarni bo'limlar bo'yicha guruhlab, belgilash/bekor qilish imkonini beruvchi komponent.
 */
export default function RolePermissionsMatrix({
  permissions = [],
  selected = [],
  onChange,
  canGrant = () => true,
  readOnly = false,
}) {
  const selectedSet = useMemo(() => new Set(selected), [selected])

  const grouped = useMemo(() => {
    const groups = new Map()
    for (const perm of permissions) {
      const groupName = perm.group || 'Boshqa'
      if (!groups.has(groupName)) {
        groups.set(groupName, [])
      }
      groups.get(groupName).push(perm)
    }
    return Array.from(groups.entries())
  }, [permissions])

  const handleToggle = (key) => {
    if (readOnly || !canGrant(key)) return
    const next = new Set(selectedSet)
    if (next.has(key)) {
      next.delete(key)
    } else {
      next.add(key)
    }
    onChange(Array.from(next))
  }

  const handleToggleGroup = (groupItems) => {
    if (readOnly) return
    const grantableKeys = groupItems
      .map((item) => item.key)
      .filter((key) => canGrant(key))

    if (grantableKeys.length === 0) return

    const allSelected = grantableKeys.every((key) => selectedSet.has(key))
    const next = new Set(selectedSet)

    for (const key of grantableKeys) {
      if (allSelected) {
        next.delete(key)
      } else {
        next.add(key)
      }
    }
    onChange(Array.from(next))
  }

  return (
    <div className="space-y-4">
      {grouped.map(([groupName, items]) => {
        const grantableItems = items.filter((item) => canGrant(item.key))
        const allSelected =
          grantableItems.length > 0 &&
          grantableItems.every((item) => selectedSet.has(item.key))

        return (
          <div
            key={groupName}
            className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-700 dark:bg-slate-900/50"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#464255] dark:text-slate-200">
                {groupName}
              </h4>
              {!readOnly && grantableItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleToggleGroup(items)}
                  className="text-xs font-semibold text-[#00B074] hover:underline cursor-pointer"
                >
                  {allSelected ? 'Hammasini yechish' : 'Hammasini belgilash'}
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {items.map((perm) => {
                const checked = selectedSet.has(perm.key)
                const allowed = canGrant(perm.key)
                const disabled = readOnly || !allowed

                return (
                  <button
                    key={perm.key}
                    type="button"
                    disabled={disabled}
                    onClick={() => handleToggle(perm.key)}
                    aria-pressed={checked}
                    className={`flex items-start gap-2.5 rounded-xl border p-2.5 text-left transition ${
                      checked
                        ? 'border-[#00B074]/50 bg-[#00B074]/8 dark:border-[#00B074]/40 dark:bg-[#00B074]/15'
                        : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800/80'
                    } ${
                      disabled
                        ? 'cursor-not-allowed opacity-65'
                        : 'cursor-pointer'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
                        checked
                          ? 'border-[#00B074] bg-[#00B074] text-white'
                          : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900'
                      }`}
                    >
                      {checked && <Check className="h-3 w-3" strokeWidth={3} />}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-semibold text-[#464255] dark:text-slate-100">
                          {perm.label || perm.key}
                        </span>
                        {!allowed && !readOnly && (
                          <Lock
                            className="h-3 w-3 shrink-0 text-[#A3A3A3]"
                            title="Sizda bu ruxsat yo'q"
                          />
                        )}
                      </div>
                      <p className="mt-0.5 truncate font-mono text-[11px] text-[#A3A3A3] dark:text-slate-400">
                        {perm.key}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
