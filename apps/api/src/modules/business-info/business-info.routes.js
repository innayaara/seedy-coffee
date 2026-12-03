import { Router } from 'express';
import * as controller from './business-info.controller.js';

const router = Router();

router.get('/', controller.getPublic);

export default router;
