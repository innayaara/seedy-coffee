import { Router } from 'express';
import { orderLimiter } from '../../middlewares/rateLimiter.js';
import { validate } from '../../middlewares/validate.js';
import * as controller from './orders.controller.js';
import { createOrderBody, orderCodeParams } from './orders.validator.js';

// Endpoint publik untuk pelanggan (tanpa login)
const router = Router();

router.post('/', orderLimiter, validate({ body: createOrderBody }), controller.create);
router.get('/:orderCode', validate({ params: orderCodeParams }), controller.getByCode);

export default router;
