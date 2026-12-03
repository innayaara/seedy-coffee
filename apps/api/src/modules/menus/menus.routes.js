import { Router } from 'express';
import { validate } from '../../middlewares/validate.js';
import { idParams } from '../../utils/commonValidators.js';
import * as controller from './menus.controller.js';
import { listMenusQuery } from './menus.validator.js';

const router = Router();

router.get('/', validate({ query: listMenusQuery }), controller.listPublic);
router.get('/:id', validate({ params: idParams }), controller.getPublic);

export default router;
