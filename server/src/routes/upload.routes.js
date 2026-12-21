import { Router } from 'express';
import { ROLES } from '../config/constants.js';
import * as uploadController from '../controllers/upload.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { authorize } from '../middlewares/authorize.js';
import { parseImageUpload } from '../middlewares/parseImageUpload.js';

const router = Router();

router.post(
  '/images',
  authenticate,
  authorize(ROLES.ADMIN),
  parseImageUpload,
  uploadController.uploadProductImages,
);

export default router;
