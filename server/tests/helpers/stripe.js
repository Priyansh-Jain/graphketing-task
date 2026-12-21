import { jest } from '@jest/globals';
import request from 'supertest';
import { app } from '../../src/app.js';
import { env } from '../../src/config/env.js';
import { stripe } from '../../src/config/stripe.js';

/**
 * Replaces every Stripe network call with a fake, so the tests never leave
 * this machine. Returns the spies, to assert on what would have been sent.
 */
export function mockStripe() {
  const paymentIntent = { id: 'pi_test_123', client_secret: 'pi_test_123_secret_abc' };

  return {
    createIntent: jest.spyOn(stripe.paymentIntents, 'create').mockResolvedValue(paymentIntent),
    retrieveIntent: jest.spyOn(stripe.paymentIntents, 'retrieve').mockResolvedValue(paymentIntent),
    cancelIntent: jest.spyOn(stripe.paymentIntents, 'cancel').mockResolvedValue({}),
    refund: jest.spyOn(stripe.refunds, 'create').mockResolvedValue({ id: 're_test_123' }),
  };
}

/**
 * Posts a "payment succeeded" event to the webhook exactly the way Stripe
 * does: a raw JSON body signed with the webhook secret.
 */
export function sendPaymentSucceeded({ eventId, orderId, signature }) {
  const payload = JSON.stringify({
    id: eventId,
    type: 'payment_intent.succeeded',
    data: { object: { id: 'pi_test_123', metadata: { orderId } } },
  });

  const validSignature = stripe.webhooks.generateTestHeaderString({
    payload,
    secret: env.STRIPE_WEBHOOK_SECRET,
  });

  return request(app)
    .post('/api/payments/webhook')
    .set('Content-Type', 'application/json')
    .set('Stripe-Signature', signature ?? validSignature)
    .send(payload);
}
