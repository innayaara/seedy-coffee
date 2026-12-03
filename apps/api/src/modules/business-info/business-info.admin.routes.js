import { Router } from 'express';
import { validate } from '../../middlewares/validate.js';
import * as controller from './business-info.controller.js';
import { businessInfoBody } from './business-info.validator.js';

// Dipasang di bawah /admin (authenticate + authorize('admin') ada di routes/index.js)
const router = Router();

router.put('/', validate({ body: businessInfoBody }), controller.update);

export default router;
