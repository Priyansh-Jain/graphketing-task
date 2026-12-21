import { Router } from 'express';
import * as cartController from '../controllers/cart.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { validate } from '../middlewares/validate.js';
import {
  addItemSchema,
  guestCartSchema,
  removeItemSchema,
  setItemQuantitySchema,
} from '../validators/cart.validator.js';

const router = Router();

// Guests keep their cart in the browser and ask the server to price it.
router.post('/quote', validate(guestCartSchema), cartController.quoteCart);

// Logged-in users have a cart stored on the server.
router.use(authenticate);

router.get('/', cartController.getCart);
router.post('/merge', validate(guestCartSchema), cartController.mergeGuestCart);
router.post('/items', validate(addItemSchema), cartController.addItem);
router.patch('/items/:productId', validate(setItemQuantitySchema), cartController.setItemQuantity);
router.delete('/items/:productId', validate(removeItemSchema), cartController.removeItem);

export default router;
