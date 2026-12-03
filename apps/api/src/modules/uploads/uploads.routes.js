import { Router } from 'express';
import { uploadImage } from '../../middlewares/upload.js';
import * as controller from './uploads.controller.js';

// Dipasang di bawah /admin (authenticate + authorize('admin') ada di routes/index.js)
const router = Router();

router.post('/', uploadImage, controller.uploadImage);

export default router;
