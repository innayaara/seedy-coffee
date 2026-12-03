import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { loginLimiter } from '../../middlewares/rateLimiter.js';
import { validate } from '../../middlewares/validate.js';
import * as controller from './auth.controller.js';
import { loginBody } from './auth.validator.js';

const router = Router();

router.post('/login', loginLimiter, validate({ body: loginBody }), controller.login);
router.post('/logout', controller.logout); // idempotent: aman dipanggil walau sesi sudah habis
router.get('/me', authenticate, controller.me);

export default router;
