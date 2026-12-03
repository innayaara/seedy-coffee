import { Navigate, createBrowserRouter } from 'react-router-dom';
import type { ComponentType } from 'react';
import CustomerLayout from '@/components/layout/CustomerLayout';
import DashboardLayout from '@/components/layout/DashboardLayout';
import ProtectedRoute from '@/routes/ProtectedRoute';
import RoleRoute from '@/routes/RoleRoute';
import HomePage from '@/pages/customer/HomePage';
import MenuPage from '@/pages/customer/MenuPage';
import MenuDetailPage from '@/pages/customer/MenuDetailPage';
import CartPage from '@/pages/customer/CartPage';
import CheckoutPage from '@/pages/customer/CheckoutPage';
import OrderStatusPage from '@/pages/customer/OrderStatusPage';
import TrackOrderPage from '@/pages/customer/TrackOrderPage';
import NotFoundPage from '@/pages/NotFoundPage';
import { PATHS } from './paths';

/**
 * Halaman dashboard di-lazy-load supaya pelanggan tidak ikut mengunduh kode dashboard.
 * Setiap halaman wajib `export default`.
 */
const lazyPage = (loader: () => Promise<{ default: ComponentType }>) => ({
  lazy: async () => ({ Component: (await loader()).default }),
});

export const router = createBrowserRouter([
  {
    element: <CustomerLayout />,
    children: [
      { path: PATHS.home, element: <HomePage /> },
      { path: PATHS.menu, element: <MenuPage /> },
      { path: '/menu/:id', element: <MenuDetailPage /> },
      { path: PATHS.cart, element: <CartPage /> },
      { path: PATHS.checkout, element: <CheckoutPage /> },
      { path: PATHS.track, element: <TrackOrderPage /> },
      { path: '/orders/:orderCode', element: <OrderStatusPage /> },
    ],
  },

  { path: PATHS.dashboard.login, ...lazyPage(() => import('@/pages/dashboard/LoginPage')) },

  {
    path: PATHS.dashboard.root,
    element: (
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to={PATHS.dashboard.orders} replace /> },
      { path: 'orders', ...lazyPage(() => import('@/pages/dashboard/OrdersPage')) },
      { path: 'orders/:id', ...lazyPage(() => import('@/pages/dashboard/OrderDetailPage')) },
      { path: 'history', ...lazyPage(() => import('@/pages/dashboard/OrderHistoryPage')) },
      {
        path: 'admin',
        element: <RoleRoute allow={['admin']} />,
        children: [
          { path: 'menus', ...lazyPage(() => import('@/pages/dashboard/admin/MenusPage')) },
          {
            path: 'categories',
            ...lazyPage(() => import('@/pages/dashboard/admin/CategoriesPage')),
          },
          {
            path: 'promotions',
            ...lazyPage(() => import('@/pages/dashboard/admin/PromotionsPage')),
          },
          {
            path: 'business-info',
            ...lazyPage(() => import('@/pages/dashboard/admin/BusinessInfoPage')),
          },
        ],
      },
    ],
  },

  { path: '*', element: <NotFoundPage /> },
]);
