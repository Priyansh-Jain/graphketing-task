import * as paymentService from '../services/payment.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const createPaymentIntent = asyncHandler(async (req, res) => {
  const payment = await paymentService.createPaymentIntent(req.params.id, req.user.id);
  sendSuccess(res, { data: payment });
});

/**
 * Stripe calls this endpoint. `req.body` is the raw Buffer here (see payment.routes.js).
 * Answering 2xx tells Stripe the event was handled; any error makes Stripe retry later.
 */
export const handleStripeWebhook = asyncHandler(async (req, res) => {
  const event = paymentService.verifyWebhookEvent(req.body, req.headers['stripe-signature']);
  await paymentService.handleStripeEvent(event);

  res.json({ received: true });
});
