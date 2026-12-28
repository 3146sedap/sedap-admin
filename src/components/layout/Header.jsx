import { useNavigate } from 'react-router-dom'
import {
  LogOut,
  Menu,
  MessageCircle,
  Moon,
  Sun,
} from 'lucide-react'
import { PERMISSIONS } from '../../config/permissions'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { getInitials } from '../../lib/format'
import HeaderSearch from './HeaderSearch'
import NotificationsPopover from './NotificationsPopover'

export default function Header({ onMenuClick }) {
  const { user, logout, can } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()

  const firstName = user?.name ? user.name.split(' ')[0] : 'Xodim'
  const roleName = user?.role?.name || 'Xodim'

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-[#F3F2F7]/90 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8 dark:border-slate-800 dark:bg-slate-900/90">
      <div className="flex items-center justify-between gap-3">
        {/* Chap qism: mobil menyu + qidiruv */}
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Yon menyuni ochish"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#464255] shadow-xs hover:bg-slate-50 lg:hidden dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Menu className="h-5 w-5" />
          </button>

          <HeaderSearch />
        </div>

        {/* O'ng qism: tugmalar va profil */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? "Yorug' rejimga o'tish" : "Qorong'i rejimga o'tish"}
            title={theme === 'dark' ? "Yorug' ko'rinish" : "Qorong'i ko'rinish"}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#464255] shadow-xs transition hover:bg-slate-50 cursor-pointer dark:bg-slate-800 dark:text-[#F7C604] dark:hover:bg-slate-700"
          >
            {theme === 'dark' ? (
              <Sun className="h-[18px] w-[18px]" />
            ) : (
              <Moon className="h-[18px] w-[18px]" />
            )}
          </button>

          <NotificationsPopover />

          {can(PERMISSIONS.CHAT_REPLY) && (
            <button
              type="button"
              onClick={() => navigate('/chat')}
              aria-label="Xabarlar"
              title="Chat"
              className="hidden h-10 w-10 items-center justify-center rounded-xl bg-[#2D9CDB]/12 text-[#2D9CDB] transition hover:bg-[#2D9CDB]/20 cursor-pointer sm:flex"
            >
              <MessageCircle className="h-[18px] w-[18px]" />
            </button>
          )}

          <div className="mx-1 hidden h-7 w-px bg-slate-300/70 sm:block dark:bg-slate-700" />

          {/* Profil */}
          <div className="flex items-center gap-2.5">
            <div className="hidden text-right md:block">
              <p className="text-sm font-semibold leading-tight text-[#464255] dark:text-slate-100">
                Salom, <span className="font-bold">{firstName}</span>
              </p>
              <p className="text-xs font-medium text-[#A3A3A3] dark:text-slate-400">
                {roleName}
              </p>
            </div>

            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#00B074] text-sm font-bold text-white shadow-xs"
              title={`${user?.name || firstName} (${roleName})`}
            >
              {getInitials(user?.name)}
            </div>

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Tizimdan chiqish"
              title="Chiqish"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#FF5B5B] shadow-xs transition hover:bg-[#FF5B5B]/10 cursor-pointer dark:bg-slate-800 dark:hover:bg-[#FF5B5B]/20"
            >
              <LogOut className="h-[18px] w-[18px]" />
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
