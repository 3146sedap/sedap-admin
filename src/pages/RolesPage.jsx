import { useMemo, useState } from 'react'
import {
  Eye,
  KeyRound,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react'
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  Field,
  LoadingState,
  StatusBadge,
  Table,
} from '../components/ui'
import RoleFormModal from '../components/roles/RoleFormModal'
import { PERMISSIONS } from '../config/permissions'
import { useAuth } from '../context/AuthContext'
import mockRolesData from '../data/mockRoles.json'
import { useApi } from '../hooks/useApi'
import { ApiError, api } from '../lib/api'

const SYSTEM_PROTECTED_KEYS = new Set(['owner', 'customer'])

function normalizePermissions(rawPermissions) {
  const catalogByKey = new Map(
    mockRolesData.permissions.map((item) => [item.key, item])
  )

  if (!Array.isArray(rawPermissions) || rawPermissions.length === 0) {
    return mockRolesData.permissions
  }

  return rawPermissions.map((item) => {
    const key = typeof item === 'string' ? item : item.key
    const fallback = catalogByKey.get(key)
    return {
      key,
      label: (typeof item === 'object' && item.label) || fallback?.label || key,
      group: (typeof item === 'object' && item.group) || fallback?.group || 'Boshqa',
    }
  })
}

function normalizeRole(role) {
  const perms = Array.isArray(role.permissions)
    ? role.permissions.map((p) => (typeof p === 'string' ? p : p.permission || p.key))
    : []

  return {
    id: role.id,
    key: role.key,
    name: role.name,
    isSystem: Boolean(role.isSystem || SYSTEM_PROTECTED_KEYS.has(role.key)),
    usersCount:
      typeof role.usersCount === 'number'
        ? role.usersCount
        : role._count?.users ?? 0,
    permissions: perms,
  }
}

export default function RolesPage() {
  const { user, can } = useAuth()
  const canManageRoles = can(PERMISSIONS.ROLES_MANAGE)

  const [searchQuery, setSearchQuery] = useState('')
  const [modalState, setModalState] = useState({
    open: false,
    mode: 'create',
    role: null,
  })
  const [deletingId, setDeletingId] = useState(null)
  const [actionError, setActionError] = useState('')

  const { data, loading, error, refetch, setData } = useApi(async () => {
    try {
      const [rolesRes, permsRes] = await Promise.all([
        api.get('/roles'),
        api.get('/roles/permissions'),
      ])
      const rawRoles = Array.isArray(rolesRes) ? rolesRes : rolesRes?.items || []
      const rawPerms = Array.isArray(permsRes) ? permsRes : permsRes?.items || []

      return {
        roles: rawRoles.map(normalizeRole),
        permissions: normalizePermissions(rawPerms),
        isFallback: false,
      }
    } catch (err) {
      if (err instanceof ApiError) throw err
      // Backend hali ishga tushirilmagan bo'lsa vaqtinchalik JSON dan foydalanamiz
      return {
        roles: mockRolesData.roles.map(normalizeRole),
        permissions: mockRolesData.permissions,
        isFallback: true,
      }
    }
  }, [])

  const roles = useMemo(() => data?.roles || [], [data])
  const permissions = useMemo(
    () => data?.permissions || mockRolesData.permissions,
    [data]
  )

  const filteredRoles = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return roles
    return roles.filter(
      (role) =>
        role.name.toLowerCase().includes(query) ||
        role.key.toLowerCase().includes(query)
    )
  }, [roles, searchQuery])

  const summary = useMemo(() => {
    const total = roles.length
    const systemCount = roles.filter((r) => r.isSystem).length
    const customCount = total - systemCount
    return { total, systemCount, customCount }
  }, [roles])

  const currentUserRoleKey =
    typeof user?.role === 'string' ? user.role : user?.role?.key

  const openCreateModal = () => {
    setActionError('')
    setModalState({ open: true, mode: 'create', role: null })
  }

  const openEditModal = (role) => {
    setActionError('')
    setModalState({ open: true, mode: 'edit', role })
  }

  const closeModal = () => {
    setModalState({ open: false, mode: 'create', role: null })
  }

  const handleSaveRole = async (payload) => {
    if (modalState.mode === 'create') {
      if (!data?.isFallback) {
        try {
          const created = await api.post('/roles', payload)
          const normalized = normalizeRole(created)
          setData((prev) => ({
            ...prev,
            roles: [...(prev?.roles || []), normalized],
          }))
          return
        } catch (err) {
          if (err instanceof ApiError) throw err
        }
      }

      const duplicate = roles.some(
        (r) => r.key.toLowerCase() === payload.key.toLowerCase()
      )
      if (duplicate) {
        throw new Error(`"${payload.key}" kalitli rol allaqachon mavjud`)
      }

      const nextId =
        roles.reduce((max, r) => Math.max(max, Number(r.id) || 0), 0) + 1
      const localRole = normalizeRole({
        id: nextId,
        ...payload,
        isSystem: false,
        usersCount: 0,
      })

      setData((prev) => ({
        ...prev,
        roles: [...(prev?.roles || []), localRole],
      }))
      return
    }

    const targetId = modalState.role?.id
    if (!data?.isFallback) {
      try {
        const updated = await api.patch(`/roles/${targetId}`, {
          name: payload.name,
          permissions: payload.permissions,
        })
        const normalized = normalizeRole(updated)
        setData((prev) => ({
          ...prev,
          roles: (prev?.roles || []).map((r) =>
            r.id === targetId ? normalized : r
          ),
        }))
        return
      } catch (err) {
        if (err instanceof ApiError) throw err
      }
    }

    setData((prev) => ({
      ...prev,
      roles: (prev?.roles || []).map((r) =>
        r.id === targetId
          ? { ...r, name: payload.name, permissions: payload.permissions }
          : r
      ),
    }))
  }

  const handleDeleteRole = async (role) => {
    if (role.isSystem || role.key === currentUserRoleKey) return
    const confirmed = window.confirm(
      `"${role.name}" rolini o'chirmoqchimisiz?`
    )
    if (!confirmed) return

    setDeletingId(role.id)
    setActionError('')

    try {
      if (!data?.isFallback) {
        try {
          await api.delete(`/roles/${role.id}`)
        } catch (err) {
          if (err instanceof ApiError) throw err
        }
      }

      setData((prev) => ({
        ...prev,
        roles: (prev?.roles || []).filter((r) => r.id !== role.id),
      }))
    } catch (err) {
      setActionError(err?.message || "Rolni o'chirishda xatolik yuz berdi")
    } finally {
      setDeletingId(null)
    }
  }

  const columns = [
    {
      key: 'name',
      title: 'Rol',
      render: (role) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#00B074]/12 text-[#00B074]">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-[#464255] dark:text-slate-100">
                {role.name}
              </span>
              {role.isSystem && <StatusBadge tone="info" label="Tizim" />}
            </div>
            <span className="font-mono text-xs text-[#A3A3A3] dark:text-slate-400">
              {role.key}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'permissions',
      title: 'Ruxsatlar',
      render: (role) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge
            tone={role.permissions.length > 0 ? 'primary' : 'neutral'}
            label={`${role.permissions.length} ta ruxsat`}
          />
          {role.permissions.slice(0, 3).map((permKey) => (
            <span
              key={permKey}
              className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-[#464255] dark:bg-slate-700/70 dark:text-slate-300"
            >
              {permKey}
            </span>
          ))}
          {role.permissions.length > 3 && (
            <span className="text-xs text-[#A3A3A3] dark:text-slate-400">
              +{role.permissions.length - 3}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'usersCount',
      title: 'Xodimlar',
      render: (role) => (
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#464255] dark:text-slate-200">
          <Users className="h-4 w-4 text-[#A3A3A3]" />
          {role.usersCount}
        </span>
      ),
    },
    {
      key: 'actions',
      title: 'Amallar',
      align: 'right',
      render: (role) => {
        const isOwner = role.key === 'owner'
        const isProtected =
          role.isSystem || role.key === currentUserRoleKey

        return (
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => openEditModal(role)}
            >
              {isOwner ? (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  Ko'rish
                </>
              ) : (
                <>
                  <Pencil className="h-3.5 w-3.5" />
                  Tahrirlash
                </>
              )}
            </Button>

            {canManageRoles && !isProtected && (
              <Button
                variant="danger"
                size="sm"
                loading={deletingId === role.id}
                onClick={() => handleDeleteRole(role)}
                aria-label={`${role.name} rolini o'chirish`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        )
      },
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#464255] dark:text-white">
            Rollar
          </h1>
          <p className="mt-1 text-sm text-[#A3A3A3] dark:text-slate-400">
            Xodimlar rollarini yaratish va tizim ruxsatlarini boshqarish
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {data?.isFallback && (
            <StatusBadge tone="warning" label="Demo ma'lumot (JSON)" />
          )}
          {canManageRoles && !loading && !error && (
            <Button variant="primary" size="md" onClick={openCreateModal}>
              <Plus className="h-4 w-4" />
              Yangi rol
            </Button>
          )}
        </div>
      </div>

      {loading && (
        <Card>
          <LoadingState message="Rollar va ruxsatlar yuklanmoqda..." />
        </Card>
      )}

      {!loading && error && (
        <Card>
          <ErrorState
            title="Rollarni yuklab bo'lmadi"
            message={error}
            onRetry={refetch}
          />
        </Card>
      )}

      {!loading && !error && roles.length === 0 && (
        <Card>
          <EmptyState
            title="Hozircha rollar yo'q"
            message="Tizimda boshqarish uchun yangi rol qo'shing."
            action={
              canManageRoles && (
                <Button variant="primary" size="sm" onClick={openCreateModal}>
                  <Plus className="h-4 w-4" />
                  Yangi rol
                </Button>
              )
            }
          />
        </Card>
      )}

      {!loading && !error && roles.length > 0 && (
        <>
          <section
            className="grid grid-cols-1 gap-4 sm:grid-cols-3"
            aria-label="Rollar statistikasi"
          >
            <Card className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#A3A3A3] dark:text-slate-400">
                  Jami rollar
                </p>
                <p className="mt-1 text-2xl font-bold text-[#464255] dark:text-white">
                  {summary.total}
                </p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#00B074]/12 text-[#00B074]">
                <ShieldCheck className="h-5 w-5" />
              </div>
            </Card>

            <Card className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#A3A3A3] dark:text-slate-400">
                  Qo'shilgan rollar
                </p>
                <p className="mt-1 text-2xl font-bold text-[#464255] dark:text-white">
                  {summary.customCount}
                </p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#2D9CDB]/12 text-[#2D9CDB]">
                <Users className="h-5 w-5" />
              </div>
            </Card>

            <Card className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#A3A3A3] dark:text-slate-400">
                  Ruxsatlar soni
                </p>
                <p className="mt-1 text-2xl font-bold text-[#464255] dark:text-white">
                  {permissions.length}
                </p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F7C604]/18 text-[#9A7A00] dark:text-[#F7C604]">
                <KeyRound className="h-5 w-5" />
              </div>
            </Card>
          </section>

          {actionError && (
            <div className="rounded-xl border border-[#FF5B5B]/30 bg-[#FF5B5B]/10 px-4 py-3 text-sm font-medium text-[#FF5B5B]">
              {actionError}
            </div>
          )}

          <Card className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-bold text-[#464255] dark:text-slate-100">
                  Rollar ro'yxati
                </h2>
                <p className="text-xs text-[#A3A3A3] dark:text-slate-400">
                  Topildi: {filteredRoles.length} ta rol (`owner` va `customer` o'chirilmaydi)
                </p>
              </div>

              <Field
                icon={Search}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rol nomi yoki kaliti..."
                aria-label="Rollarni qidirish"
                className="w-full sm:w-64"
              />
            </div>

            <Table
              columns={columns}
              data={filteredRoles}
              emptyTitle="Mos rol topilmadi"
              emptyMessage="Qidiruv so'zini tozalab ko'ring."
            />
          </Card>
        </>
      )}

      <RoleFormModal
        open={modalState.open}
        mode={modalState.mode}
        initialRole={modalState.role}
        permissions={permissions}
        canGrant={(permKey) => can(permKey)}
        onClose={closeModal}
        onSubmit={handleSaveRole}
      />
    </div>
  )
}
