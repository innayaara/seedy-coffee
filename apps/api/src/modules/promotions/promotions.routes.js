import { Router } from 'express';
import * as controller from './promotions.controller.js';

const router = Router();

router.get('/', controller.listActive);

export default router;
