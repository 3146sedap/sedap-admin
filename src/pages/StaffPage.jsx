import { Mail, Shield } from 'lucide-react'
import { Card, StatusBadge, Table } from '../components/ui'
import { getInitials } from '../lib/format'

const STAFF_MEMBERS = [
  {
    id: 1,
    name: 'Qudratilla Sadullayev',
    email: 'qudratilla@sedap.uz',
    role: 'Administrator',
    status: 'ACTIVE',
    avatarColor: 'bg-[#00B074]/15 text-[#00B074]',
  },
  {
    id: 2,
    name: 'Dilnoza Rashidova',
    email: 'dilnoza@sedap.uz',
    role: 'Menejer',
    status: 'ACTIVE',
    avatarColor: 'bg-[#2D9CDB]/15 text-[#2D9CDB]',
  },
  {
    id: 3,
    name: 'Javohir Toshmatov',
    email: 'javohir@sedap.uz',
    role: 'Oshpaz',
    status: 'ACTIVE',
    avatarColor: 'bg-[#F7C604]/20 text-[#9A7A00] dark:text-[#F7C604]',
  },
  {
    id: 4,
    name: 'Madina Nurmatova',
    email: 'madina@sedap.uz',
    role: 'Kuryer',
    status: 'BLOCKED',
    avatarColor: 'bg-[#FF5B5B]/15 text-[#FF5B5B]',
  },
]

const COLUMNS = [
  {
    key: 'name',
    title: 'Ism',
    render: (row) => (
      <div className="flex items-center gap-3 min-w-[180px]">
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
      <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-[#464255] dark:bg-slate-700 dark:text-slate-200">
        <Shield className="h-3.5 w-3.5 text-[#A3A3A3]" />
        {row.role}
      </span>
    ),
  },
  {
    key: 'status',
    title: 'Holati',
    render: (row) => <StatusBadge status={row.status} />,
  },
]

export default function StaffPage() {
  const activeCount = STAFF_MEMBERS.filter((m) => m.status === 'ACTIVE').length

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

        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-white px-4 py-2 text-center shadow-[0_4px_20px_rgba(0,0,0,0.03)] dark:bg-slate-800/95 dark:ring-1 dark:ring-slate-700/70">
            <div className="text-xs font-medium text-[#A3A3A3] dark:text-slate-400">
              Jami
            </div>
            <div className="text-lg font-bold text-[#464255] dark:text-white">
              {STAFF_MEMBERS.length}
            </div>
          </div>
          <div className="rounded-xl bg-white px-4 py-2 text-center shadow-[0_4px_20px_rgba(0,0,0,0.03)] dark:bg-slate-800/95 dark:ring-1 dark:ring-slate-700/70">
            <div className="text-xs font-medium text-[#A3A3A3] dark:text-slate-400">
              Faol
            </div>
            <div className="text-lg font-bold text-[#00B074]">{activeCount}</div>
          </div>
        </div>
      </div>

      <Card>
        <Table
          columns={COLUMNS}
          data={STAFF_MEMBERS}
          emptyTitle="Xodimlar topilmadi"
          emptyMessage="Hozircha xodimlar ro'yxati bo'sh."
        />
        <div className="mt-3 border-t border-slate-100 pt-3 text-xs text-[#A3A3A3] dark:border-slate-700/70 dark:text-slate-400">
          Jami {STAFF_MEMBERS.length} ta xodim ko&apos;rsatilmoqda
        </div>
      </Card>
    </div>
  )
}
