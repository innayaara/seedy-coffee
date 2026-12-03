import { Router } from 'express';
import * as controller from './health.controller.js';

const router = Router();

router.get('/', controller.health);
router.get('/db', controller.healthDb);

export default router;
