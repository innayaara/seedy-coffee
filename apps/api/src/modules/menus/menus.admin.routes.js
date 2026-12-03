import { Router } from 'express';
import { validate } from '../../middlewares/validate.js';
import { idParams } from '../../utils/commonValidators.js';
import * as controller from './menus.controller.js';
import { availabilityBody, listMenusQuery, menuBody } from './menus.validator.js';

// Dipasang di bawah /admin (authenticate + authorize('admin') ada di routes/index.js)
const router = Router();

router.get('/', validate({ query: listMenusQuery }), controller.listAdmin);
router.post('/', validate({ body: menuBody }), controller.create);
router.get('/:id', validate({ params: idParams }), controller.getAdmin);
router.put('/:id', validate({ params: idParams, body: menuBody }), controller.update);
router.patch(
  '/:id/availability',
  validate({ params: idParams, body: availabilityBody }),
  controller.setAvailability,
);
router.delete('/:id', validate({ params: idParams }), controller.remove);

export default router;
