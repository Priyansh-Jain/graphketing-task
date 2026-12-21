/** Runs once after all test files: stops the in-memory MongoDB. */
export default async function globalTeardown() {
  await globalThis.__MONGO_REPLICA_SET__.stop();
}
