import { Router } from 'express';
import { ROLES } from '../config/constants.js';
import { authenticate } from '../middlewares/authenticate.js';
import { authorize } from '../middlewares/authorize.js';

import authRoutes from '../modules/auth/auth.routes.js';
import businessInfoAdminRoutes from '../modules/business-info/business-info.admin.routes.js';
import businessInfoRoutes from '../modules/business-info/business-info.routes.js';
import categoriesAdminRoutes from '../modules/categories/categories.admin.routes.js';
import categoriesRoutes from '../modules/categories/categories.routes.js';
import chatbotRoutes from '../modules/chatbot/chatbot.routes.js';
import healthRoutes from '../modules/health/health.routes.js';
import menusAdminRoutes from '../modules/menus/menus.admin.routes.js';
import menusRoutes from '../modules/menus/menus.routes.js';
import ordersDashboardRoutes from '../modules/orders/orders.dashboard.routes.js';
import ordersRoutes from '../modules/orders/orders.routes.js';
import promotionsAdminRoutes from '../modules/promotions/promotions.admin.routes.js';
import promotionsRoutes from '../modules/promotions/promotions.routes.js';
import uploadsRoutes from '../modules/uploads/uploads.routes.js';

const router = Router();

// ---- Sistem & autentikasi ----
router.use('/health', healthRoutes);
router.use('/auth', authRoutes);

// ---- Publik (pelanggan, tanpa login) ----
router.use('/categories', categoriesRoutes);
router.use('/menus', menusRoutes);
router.use('/promotions', promotionsRoutes);
router.use('/business-info', businessInfoRoutes);
router.use('/orders', ordersRoutes);
router.use('/chat', chatbotRoutes);

// ---- Dashboard staf (staff + admin) ----
router.use(
  '/dashboard/orders',
  authenticate,
  authorize(ROLES.STAFF, ROLES.ADMIN),
  ordersDashboardRoutes,
);

// ---- Dashboard admin (admin saja) ----
const admin = Router();
admin.use('/categories', categoriesAdminRoutes);
admin.use('/menus', menusAdminRoutes);
admin.use('/promotions', promotionsAdminRoutes);
admin.use('/business-info', businessInfoAdminRoutes);
admin.use('/uploads', uploadsRoutes);
router.use('/admin', authenticate, authorize(ROLES.ADMIN), admin);

export default router;
