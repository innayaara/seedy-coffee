import { Router } from 'express';
import { validate } from '../../middlewares/validate.js';
import { idParams } from '../../utils/commonValidators.js';
import * as controller from './orders.controller.js';
import { dashboardListQuery, updateStatusBody } from './orders.validator.js';

// Dipasang di /dashboard/orders (authenticate + authorize('staff','admin') ada di routes/index.js)
const router = Router();

router.get('/', validate({ query: dashboardListQuery }), controller.listForDashboard);
// Harus didefinisikan SEBELUM '/:id' agar 'summary' tidak dianggap sebagai id
router.get('/summary', controller.getSummary);
router.get('/:id', validate({ params: idParams }), controller.getById);
router.patch(
  '/:id/status',
  validate({ params: idParams, body: updateStatusBody }),
  controller.updateStatus,
);

export default router;
