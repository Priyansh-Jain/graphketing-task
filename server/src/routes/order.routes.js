import { Router } from 'express';
import * as orderController from '../controllers/order.controller.js';
import * as paymentController from '../controllers/payment.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { validate } from '../middlewares/validate.js';
import {
  listMyOrdersSchema,
  orderIdSchema,
  placeOrderSchema,
} from '../validators/order.validator.js';

const router = Router();

router.use(authenticate);

router.post('/', validate(placeOrderSchema), orderController.placeOrder);
router.get('/', validate(listMyOrdersSchema), orderController.listMyOrders);
router.get('/:id', validate(orderIdSchema), orderController.getOrder);
router.post('/:id/cancel', validate(orderIdSchema), orderController.cancelOrder);
router.post('/:id/payment-intent', validate(orderIdSchema), paymentController.createPaymentIntent);

export default router;
