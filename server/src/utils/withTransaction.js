import mongoose from 'mongoose';

/**
 * Runs `work` inside a MongoDB transaction and returns its result.
 * Everything written with the given session is committed together or not at all.
 * The driver automatically retries the callback on transient write conflicts,
 * which is what lets two simultaneous buyers of the last unit be resolved safely.
 *
 * @template T
 * @param {(session: import('mongoose').ClientSession) => Promise<T>} work
 * @returns {Promise<T>}
 */
export async function withTransaction(work) {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } finally {
    await session.endSession();
  }
}
