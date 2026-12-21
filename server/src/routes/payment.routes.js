import express, { Router } from 'express';
import * as paymentController from '../controllers/payment.controller.js';

/**
 * Mounted in app.js BEFORE express.json(): Stripe signs the exact bytes it
 * sends, so this route must receive the raw, unparsed request body.
 */
const router = Router();

router.post(
  '/webhook',
  express.raw({ type: 'application/json' }),
  paymentController.handleStripeWebhook,
);

export default router;
