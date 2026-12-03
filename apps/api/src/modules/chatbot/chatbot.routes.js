import { Router } from 'express';
import { chatLimiter } from '../../middlewares/rateLimiter.js';
import { validate } from '../../middlewares/validate.js';
import * as controller from './chatbot.controller.js';
import { chatBody } from './chatbot.validator.js';

const router = Router();

router.post('/', chatLimiter, validate({ body: chatBody }), controller.chat);

export default router;
