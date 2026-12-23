import { NavLink } from 'react-router-dom'
import { Sparkles, X } from 'lucide-react'
import { getVisibleNavItems } from '../../config/navigation'
import { useAuth } from '../../context/AuthContext'

export default function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth()
  const navItems = getVisibleNavItems(user)

  return (
    <>
      {/* Mobil fon pardasi */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col border-r border-slate-100 bg-white transition-transform duration-200 ease-out lg:static lg:translate-x-0 dark:border-slate-800 dark:bg-slate-900 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brend */}
        <div className="flex items-center justify-between px-6 pt-7 pb-6">
          <div className="select-none">
            <div className="flex items-baseline gap-0.5">
              <span className="text-3xl font-extrabold tracking-tight text-[#464255] dark:text-white">
                Sedap
              </span>
              <span className="text-3xl font-extrabold text-[#00B074]">.</span>
            </div>
            <p className="mt-0.5 text-xs font-medium text-[#A3A3A3] dark:text-slate-400">
              Restoran boshqaruv paneli
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Menyuni yopish"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[#464255] hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigatsiya */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `group relative flex items-center gap-3.5 rounded-xl px-4 py-3 text-sm transition-colors ${
                    isActive
                      ? 'bg-[#00B074]/12 font-bold text-[#00B074] dark:bg-[#00B074]/18'
                      : 'font-medium text-[#464255] hover:bg-slate-50 hover:text-[#00B074] dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-[#00B074]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span
                        className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-[#00B074]"
                        aria-hidden="true"
                      />
                    )}
                    <Icon className="h-[18px] w-[18px] shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>

        {/* Pastki karta */}
        <div className="p-4">
          <div className="rounded-2xl bg-[#00B074] p-4 text-white shadow-md shadow-[#00B074]/20">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/85">
              <Sparkles className="h-4 w-4" />
              <span>Sedap Admin</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-white/90">
              Buyurtmalar, menyu va xodimlarni bitta qulay paneldan boshqaring.
            </p>
          </div>

          <p className="mt-4 px-2 text-center text-[11px] font-medium text-[#A3A3A3] dark:text-slate-500">
            Sedap Restaurant Admin © 2026
          </p>
        </div>
      </aside>
    </>
  )
}
