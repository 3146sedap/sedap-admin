import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Ban,
  CheckCircle2,
  Mail,
  Plus,
  Search,
  Shield,
  X,
} from 'lucide-react'
import { Button, Card, Field, StatusBadge, Table } from '../components/ui'
import { getInitials } from '../lib/format'

const ROLES = ['Administrator', 'Menejer', 'Operator', 'Oshpaz', 'Kuryer']

const AVATAR_COLORS = [
  'bg-[#00B074]/15 text-[#00B074]',
  'bg-[#2D9CDB]/15 text-[#2D9CDB]',
  'bg-[#F7C604]/20 text-[#9A7A00] dark:text-[#F7C604]',
  'bg-[#FF5B5B]/15 text-[#FF5B5B]',
]

const INITIAL_STAFF = [
  {
    id: 1,
    name: 'Qudratilla Sadullayev',
    email: 'qudratilla@sedap.uz',
    role: 'Administrator',
    status: 'ACTIVE',
    avatarColor: AVATAR_COLORS[0],
  },
  {
    id: 2,
    name: 'Dilnoza Rashidova',
    email: 'dilnoza@sedap.uz',
    role: 'Menejer',
    status: 'ACTIVE',
    avatarColor: AVATAR_COLORS[1],
  },
  {
    id: 3,
    name: 'Javohir Toshmatov',
    email: 'javohir@sedap.uz',
    role: 'Oshpaz',
    status: 'ACTIVE',
    avatarColor: AVATAR_COLORS[2],
  },
  {
    id: 4,
    name: 'Madina Nurmatova',
    email: 'madina@sedap.uz',
    role: 'Kuryer',
    status: 'BLOCKED',
    avatarColor: AVATAR_COLORS[3],
  },
]

const EMPTY_FORM = {
  name: '',
  email: '',
  role: 'Oshpaz',
}

const SELECT_CLASSES =
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#464255] transition focus:border-[#00B074] focus:outline-none focus:ring-2 focus:ring-[#00B074]/20 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100'

export default function StaffPage() {
  const [staff, setStaff] = useState(INITIAL_STAFF)
  const [search, setSearch] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})

  const closeModal = useCallback(() => {
    setIsModalOpen(false)
    setForm(EMPTY_FORM)
    setErrors({})
  }, [])

  useEffect(() => {
    if (!isModalOpen) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeModal()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isModalOpen, closeModal])

  const handleRoleChange = useCallback((id, nextRole) => {
    setStaff((prev) =>
      prev.map((member) =>
        member.id === id ? { ...member, role: nextRole } : member
      )
    )
  }, [])

  const handleToggleStatus = useCallback((id) => {
    setStaff((prev) =>
      prev.map((member) =>
        member.id === id
          ? {
              ...member,
              status: member.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE',
            }
          : member
      )
    )
  }, [])

  const handleFormChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  const handleAddStaff = (e) => {
    e.preventDefault()
    const name = form.name.trim()
    const email = form.email.trim().toLowerCase()
    const nextErrors = {}

    if (!name) {
      nextErrors.name = 'Ism kiritilishi shart'
    }

    if (!email) {
      nextErrors.email = 'Email kiritilishi shart'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Email formati noto'g'ri"
    } else if (staff.some((m) => m.email.toLowerCase() === email)) {
      nextErrors.email = 'Bu email allaqachon mavjud'
    }

    if (!ROLES.includes(form.role)) {
      nextErrors.role = 'Rolni tanlang'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setStaff((prev) => {
      const nextId = prev.reduce((max, m) => Math.max(max, m.id), 0) + 1
      return [
        {
          id: nextId,
          name,
          email,
          role: form.role,
          status: 'ACTIVE',
          avatarColor: AVATAR_COLORS[(nextId - 1) % AVATAR_COLORS.length],
        },
        ...prev,
      ]
    })
    closeModal()
  }

  const filteredStaff = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return staff
    return staff.filter(
      (member) =>
        member.name.toLowerCase().includes(query) ||
        member.email.toLowerCase().includes(query)
    )
  }, [staff, search])

  const activeCount = useMemo(
    () => staff.filter((member) => member.status === 'ACTIVE').length,
    [staff]
  )

  const columns = useMemo(
    () => [
      {
        key: 'name',
        title: 'Ism',
        render: (row) => (
          <div className="flex min-w-[180px] items-center gap-3">
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${row.avatarColor}`}
              aria-hidden="true"
            >
              {getInitials(row.name)}
            </span>
            <span className="font-semibold text-[#464255] dark:text-slate-100">
              {row.name}
            </span>
          </div>
        ),
      },
      {
        key: 'email',
        title: 'Email',
        render: (row) => (
          <a
            href={`mailto:${row.email}`}
            className="inline-flex items-center gap-1.5 text-[#464255] transition-colors hover:text-[#00B074] dark:text-slate-300 dark:hover:text-[#00B074]"
          >
            <Mail className="h-3.5 w-3.5 shrink-0 text-[#A3A3A3]" />
            <span>{row.email}</span>
          </a>
        ),
      },
      {
        key: 'role',
        title: 'Rol',
        render: (row) => (
          <div className="relative inline-flex items-center">
            <Shield
              className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#A3A3A3]"
              aria-hidden="true"
            />
            <select
              aria-label={`${row.name} roli`}
              value={row.role}
              onChange={(e) => handleRoleChange(row.id, e.target.value)}
              className="cursor-pointer rounded-lg border border-slate-200 bg-slate-50 py-1.5 pr-7 pl-8 text-xs font-semibold text-[#464255] transition focus:border-[#00B074] focus:outline-none focus:ring-2 focus:ring-[#00B074]/20 dark:border-slate-700 dark:bg-slate-700/70 dark:text-slate-100"
            >
              {ROLES.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>
        ),
      },
      {
        key: 'status',
        title: 'Holati',
        render: (row) => <StatusBadge status={row.status} />,
      },
      {
        key: 'actions',
        title: 'Amallar',
        align: 'right',
        render: (row) => {
          const isActive = row.status === 'ACTIVE'
          return (
            <div className="flex justify-end">
              <Button
                size="sm"
                variant={isActive ? 'danger' : 'secondary'}
                onClick={() => handleToggleStatus(row.id)}
              >
                {isActive ? (
                  <>
                    <Ban className="h-3.5 w-3.5" />
                    Bloklash
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Blokdan chiqarish
                  </>
                )}
              </Button>
            </div>
          )
        },
      },
    ],
    [handleRoleChange, handleToggleStatus]
  )

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#464255] dark:text-white">
            Xodimlar
          </h1>
          <p className="text-sm text-[#A3A3A3] dark:text-slate-400">
            Jamoa a&apos;zolarining ro&apos;yxati, rollari va joriy holati
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl bg-white px-4 py-2 text-center shadow-[0_4px_20px_rgba(0,0,0,0.03)] dark:bg-slate-800/95 dark:ring-1 dark:ring-slate-700/70">
            <div className="text-xs font-medium text-[#A3A3A3] dark:text-slate-400">
              Jami
            </div>
            <div className="text-lg font-bold text-[#464255] dark:text-white">
              {staff.length}
            </div>
          </div>
          <div className="rounded-xl bg-white px-4 py-2 text-center shadow-[0_4px_20px_rgba(0,0,0,0.03)] dark:bg-slate-800/95 dark:ring-1 dark:ring-slate-700/70">
            <div className="text-xs font-medium text-[#A3A3A3] dark:text-slate-400">
              Faol
            </div>
            <div className="text-lg font-bold text-[#00B074]">{activeCount}</div>
          </div>
          <Button variant="primary" onClick={() => setIsModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Yangi xodim
          </Button>
        </div>
      </div>

      <Card className="space-y-4">
        <div className="max-w-md">
          <Field
            name="staff-search"
            placeholder="Ism yoki email bo'yicha qidirish..."
            icon={Search}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            rightElement={
              search ? (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Qidiruvni tozalash"
                  className="cursor-pointer rounded-md p-0.5 text-[#A3A3A3] transition hover:text-[#464255] dark:hover:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : null
            }
          />
        </div>

        <Table
          columns={columns}
          data={filteredStaff}
          emptyTitle={search.trim() ? 'Xodim topilmadi' : 'Xodimlar topilmadi'}
          emptyMessage={
            search.trim()
              ? `«${search.trim()}» so'rovi bo'yicha hech qanday xodim topilmadi.`
              : "Hozircha xodimlar ro'yxati bo'sh."
          }
        />

        <div className="border-t border-slate-100 pt-3 text-xs text-[#A3A3A3] dark:border-slate-700/70 dark:text-slate-400">
          {search.trim()
            ? `Jami ${staff.length} tadan ${filteredStaff.length} ta xodim ko'rsatilmoqda`
            : `Jami ${staff.length} ta xodim ko'rsatilmoqda`}
        </div>
      </Card>

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
          onClick={closeModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-staff-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-800 dark:ring-1 dark:ring-slate-700"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2
                  id="add-staff-title"
                  className="text-lg font-bold text-[#464255] dark:text-white"
                >
                  Yangi xodim
                </h2>
                <p className="text-xs text-[#A3A3A3] dark:text-slate-400">
                  Jamoaga yangi xodim qo&apos;shish uchun ma&apos;lumotlarni kiriting
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Yopish"
                className="cursor-pointer rounded-lg p-1.5 text-[#A3A3A3] transition hover:bg-slate-100 hover:text-[#464255] dark:hover:bg-slate-700 dark:hover:text-slate-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddStaff} noValidate className="space-y-4">
              <Field
                label="Ism"
                name="name"
                placeholder="Masalan: Azizbek Rahimov"
                value={form.name}
                onChange={handleFormChange('name')}
                error={errors.name}
                autoFocus
              />

              <Field
                label="Email"
                name="email"
                type="email"
                placeholder="azizbek@sedap.uz"
                value={form.email}
                onChange={handleFormChange('email')}
                error={errors.email}
              />

              <Field label="Rol" name="role" error={errors.role}>
                <select
                  id="role"
                  name="role"
                  value={form.role}
                  onChange={handleFormChange('role')}
                  className={SELECT_CLASSES}
                >
                  {ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </Field>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button variant="outline" onClick={closeModal}>
                  Bekor qilish
                </Button>
                <Button type="submit" variant="primary">
                  <Plus className="h-4 w-4" />
                  Qo&apos;shish
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
