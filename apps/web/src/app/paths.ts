/** Satu sumber kebenaran untuk semua path route frontend. */
export const PATHS = {
  home: '/',
  menu: '/menu',
  menuDetail: (id: number | string) => `/menu/${id}`,
  cart: '/cart',
  track: '/track',
  checkout: '/checkout',
  orderStatus: (orderCode: string) => `/orders/${encodeURIComponent(orderCode)}`,

  dashboard: {
    root: '/dashboard',
    login: '/dashboard/login',
    orders: '/dashboard/orders',
    orderDetail: (id: number | string) => `/dashboard/orders/${id}`,
    history: '/dashboard/history',
    admin: {
      menus: '/dashboard/admin/menus',
      categories: '/dashboard/admin/categories',
      promotions: '/dashboard/admin/promotions',
      businessInfo: '/dashboard/admin/business-info',
    },
  },
} as const;
