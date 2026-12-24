import { useEffect, useState } from 'react'
import { Shield, X } from 'lucide-react'
import { Button, Field, StatusBadge } from '../ui'
import RolePermissionsMatrix from './RolePermissionsMatrix'

function slugifyKey(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
}

/**
 * Yangi rol yaratish yoki mavjud rolning nomi va ruxsatlarini tahrirlash modali.
 */
export default function RoleFormModal({
  open,
  mode = 'create',
  initialRole = null,
  permissions = [],
  canGrant = () => true,
  onClose,
  onSubmit,
}) {
  const [name, setName] = useState('')
  const [key, setKey] = useState('')
  const [keyTouched, setKeyTouched] = useState(false)
  const [selectedPermissions, setSelectedPermissions] = useState([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const isEdit = mode === 'edit'
  const isOwnerRole = initialRole?.key === 'owner'
  const isSystemRole = Boolean(initialRole?.isSystem)

  useEffect(() => {
    if (!open) return
    if (isEdit && initialRole) {
      setName(initialRole.name || '')
      setKey(initialRole.key || '')
      setKeyTouched(true)
      setSelectedPermissions(initialRole.permissions || [])
    } else {
      setName('')
      setKey('')
      setKeyTouched(false)
      setSelectedPermissions(['admin.access'])
    }
    setError('')
    setSaving(false)
  }, [open, isEdit, initialRole])

  if (!open) return null

  const handleNameChange = (value) => {
    setName(value)
    if (!isEdit && !keyTouched) {
      setKey(slugifyKey(value))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const trimmedName = name.trim()
    const resolvedKey = (isEdit ? initialRole?.key : slugifyKey(key || name)) || ''

    if (!trimmedName) {
      setError('Rol nomini kiriting')
      return
    }

    if (!isEdit && !resolvedKey) {
      setError("Rol kalitini (lotin harflarida, masalan: cashier) kiriting")
      return
    }

    setSaving(true)
    setError('')
    try {
      await onSubmit({
        name: trimmedName,
        key: resolvedKey,
        permissions: selectedPermissions,
      })
      onClose()
    } catch (err) {
      setError(err?.message || 'Rolni saqlashda xatolik yuz berdi')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 backdrop-blur-[2px] sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="role-modal-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl dark:bg-slate-800 dark:ring-1 dark:ring-slate-700">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-700">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#00B074]/12 text-[#00B074]">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="role-modal-title"
                  className="text-base font-bold text-[#464255] dark:text-white"
                >
                  {isEdit ? `Rolni tahrirlash: ${initialRole?.name}` : 'Yangi rol yaratish'}
                </h2>
                {isSystemRole && (
                  <StatusBadge tone="info" label="Tizim roli" />
                )}
              </div>
              <p className="text-xs text-[#A3A3A3] dark:text-slate-400">
                {isOwnerRole
                  ? "Egasi roli doim barcha ruxsatlarga ega va o'zgartirilmaydi."
                  : "Rol nomi va unga beriladigan ruxsatlarni belgilang."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Yopish"
            className="rounded-lg p-1.5 text-[#A3A3A3] transition hover:bg-slate-100 hover:text-[#464255] cursor-pointer dark:hover:bg-slate-700 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-5 overflow-y-auto p-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field
                label="Rol nomi"
                name="roleName"
                value={name}
                disabled={saving || isOwnerRole}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Masalan: Kassir"
              />

              <Field
                label="Kalit (key)"
                name="roleKey"
                value={key}
                disabled={saving || isEdit}
                onChange={(e) => {
                  setKeyTouched(true)
                  setKey(slugifyKey(e.target.value))
                }}
                placeholder="Masalan: cashier"
                hint={
                  isEdit
                    ? "Mavjud rol kaliti o'zgartirilmaydi"
                    : 'Faqat kichik lotin harflari va _'
                }
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[#464255] dark:text-slate-200">
                  Ruxsatlar ({selectedPermissions.length} ta tanlangan)
                </span>
              </div>

              <RolePermissionsMatrix
                permissions={permissions}
                selected={selectedPermissions}
                onChange={setSelectedPermissions}
                canGrant={canGrant}
                readOnly={isOwnerRole || saving}
              />
            </div>

            {error && (
              <p className="rounded-xl bg-[#FF5B5B]/10 px-3.5 py-2.5 text-xs font-semibold text-[#FF5B5B]">
                {error}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 px-5 py-3.5 dark:border-slate-700">
            <Button
              variant="ghost"
              size="md"
              disabled={saving}
              onClick={onClose}
            >
              Bekor qilish
            </Button>
            {!isOwnerRole && (
              <Button
                type="submit"
                variant="primary"
                size="md"
                loading={saving}
              >
                {isEdit ? "O'zgarishlarni saqlash" : 'Rol yaratish'}
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}
