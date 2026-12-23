import {
  LayoutDashboard,
  ClipboardList,
  Users,
  BarChart3,
  MessageSquareQuote,
  UtensilsCrossed,
  CalendarDays,
  MessageCircle,
  Wallet,
  UserCog,
  ShieldCheck,
} from 'lucide-react'
import { PERMISSIONS, can } from './permissions'

export const NAV_ITEMS = [
  {
    path: '/dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    permission: PERMISSIONS.ANALYTICS_READ,
    owner: 'Jamoa',
  },
  {
    path: '/orders',
    label: 'Order List',
    icon: ClipboardList,
    permission: PERMISSIONS.ORDERS_READ,
    owner: 'Sarvar',
  },
  {
    path: '/customers',
    label: 'Customer',
    icon: Users,
    permission: PERMISSIONS.CUSTOMERS_READ,
    owner: 'Umar',
  },
  {
    path: '/analytics',
    label: 'Analytics',
    icon: BarChart3,
    permission: PERMISSIONS.ANALYTICS_READ,
    owner: 'Jamoa',
  },
  {
    path: '/reviews',
    label: 'Reviews',
    icon: MessageSquareQuote,
    permission: PERMISSIONS.REVIEWS_REPLY,
    owner: 'Sayfulloh',
  },
  {
    path: '/foods',
    label: 'Foods',
    icon: UtensilsCrossed,
    permission: PERMISSIONS.FOODS_WRITE,
    owner: 'Muhammadamin',
  },
  {
    path: '/calendar',
    label: 'Calendar',
    icon: CalendarDays,
    permission: PERMISSIONS.CALENDAR_READ,
    owner: 'Madina',
  },
  {
    path: '/chat',
    label: 'Chat',
    icon: MessageCircle,
    permission: PERMISSIONS.CHAT_REPLY,
    owner: 'Jamoa',
  },
  {
    path: '/wallet',
    label: 'Wallet',
    icon: Wallet,
    permission: PERMISSIONS.WALLET_READ,
    owner: 'Hasan',
  },
  {
    path: '/staff',
    label: 'Xodimlar',
    icon: UserCog,
    permission: PERMISSIONS.STAFF_READ,
    owner: 'Jamoa',
  },
  {
    path: '/roles',
    label: 'Rollar',
    icon: ShieldCheck,
    permission: PERMISSIONS.ROLES_MANAGE,
    owner: 'Jamoa',
  },
]

export function getVisibleNavItems(user) {
  return NAV_ITEMS.filter((item) => can(user, item.permission))
}

export function getDefaultRoute(user) {
  if (!user) return '/login'
  const firstAllowed = NAV_ITEMS.find((item) => can(user, item.permission))
  return firstAllowed ? firstAllowed.path : '/unauthorized'
}
