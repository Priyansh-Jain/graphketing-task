import cron from 'node-cron';
import { logger } from '../config/logger.js';
import { expirePendingOrders } from '../services/order.service.js';

const EVERY_MINUTE = '* * * * *';

/**
 * Every minute, cancels orders that have been waiting for payment for more
 * than 30 minutes and puts their items back in stock.
 *
 * @returns the scheduled task (call `.stop()` on shutdown)
 */
export function scheduleOrderExpiry() {
  return cron.schedule(
    EVERY_MINUTE,
    async () => {
      try {
        const expiredCount = await expirePendingOrders();
        if (expiredCount > 0) logger.info({ expiredCount }, 'Expired unpaid orders');
      } catch (error) {
        logger.error({ err: error }, 'Order expiry job failed');
      }
    },
    // Skip a run if the previous one is still working.
    { noOverlap: true },
  );
}
