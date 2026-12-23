export const PERMISSIONS = {
  ADMIN_ACCESS: 'admin.access',
  ANALYTICS_READ: 'analytics.read',
  ORDERS_READ: 'orders.read',
  ORDERS_ACCEPT: 'orders.accept',
  ORDERS_COOK: 'orders.cook',
  ORDERS_DELIVER: 'orders.deliver',
  ORDERS_CANCEL: 'orders.cancel',
  FOODS_WRITE: 'foods.write',
  CUSTOMERS_READ: 'customers.read',
  CUSTOMERS_WRITE: 'customers.write',
  REVIEWS_REPLY: 'reviews.reply',
  CALENDAR_READ: 'calendar.read',
  CALENDAR_WRITE: 'calendar.write',
  CHAT_REPLY: 'chat.reply',
  WALLET_READ: 'wallet.read',
  WALLET_WRITE: 'wallet.write',
  STAFF_READ: 'staff.read',
  STAFF_WRITE: 'staff.write',
  ROLES_MANAGE: 'roles.manage',
}

export function can(user, permission) {
  if (!user) return false
  if (!permission) return true

  const roleKey = typeof user.role === 'string' ? user.role : user.role?.key
  if (roleKey === 'owner') return true

  const permissions = user.permissions || user.role?.permissions || []
  return permissions.includes('*') || permissions.includes(permission)
}
