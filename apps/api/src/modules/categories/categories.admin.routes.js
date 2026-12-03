import { Router } from 'express';
import { validate } from '../../middlewares/validate.js';
import { idParams } from '../../utils/commonValidators.js';
import * as controller from './categories.controller.js';
import { categoryBody } from './categories.validator.js';

// Dipasang di bawah /admin (authenticate + authorize('admin') ada di routes/index.js)
const router = Router();

router.get('/', controller.listAdmin);
router.post('/', validate({ body: categoryBody }), controller.create);
router.put('/:id', validate({ params: idParams, body: categoryBody }), controller.update);
router.delete('/:id', validate({ params: idParams }), controller.remove);

export default router;
