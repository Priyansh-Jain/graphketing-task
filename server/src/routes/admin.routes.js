import { Router } from 'express';
import { ROLES } from '../config/constants.js';
import * as dashboardController from '../controllers/dashboard.controller.js';
import * as orderController from '../controllers/order.controller.js';
import * as userController from '../controllers/user.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { authorize } from '../middlewares/authorize.js';
import { validate } from '../middlewares/validate.js';
import { advanceOrderStatusSchema, listAllOrdersSchema } from '../validators/order.validator.js';
import { listUsersSchema, setUserStatusSchema } from '../validators/user.validator.js';

/** Admin-only views across all users' data. The role guard covers every route in this file. */
const router = Router();

router.use(authenticate, authorize(ROLES.ADMIN));

router.get('/stats', dashboardController.getDashboardStats);

router.get('/users', validate(listUsersSchema), userController.listUsers);
router.patch('/users/:id/status', validate(setUserStatusSchema), userController.setUserStatus);

router.get('/orders', validate(listAllOrdersSchema), orderController.listAllOrders);
router.patch(
  '/orders/:id/status',
  validate(advanceOrderStatusSchema),
  orderController.advanceOrderStatus,
);

export default router;
