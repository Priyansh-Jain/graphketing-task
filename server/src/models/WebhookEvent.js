import { model, Schema } from 'mongoose';

const THIRTY_DAYS_IN_SECONDS = 30 * 24 * 60 * 60;

/**
 * Records every Stripe event that has been processed.
 * The unique index on `eventId` is what makes the webhook idempotent:
 * a redelivered event cannot be inserted a second time.
 */
const webhookEventSchema = new Schema({
  eventId: { type: String, required: true, unique: true },
  // TTL index: MongoDB removes the record after 30 days (Stripe retries for 3 days at most).
  receivedAt: { type: Date, default: Date.now, expires: THIRTY_DAYS_IN_SECONDS },
});

export const WebhookEvent = model('WebhookEvent', webhookEventSchema);
