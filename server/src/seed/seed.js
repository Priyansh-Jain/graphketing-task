import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { logger } from '../config/logger.js';
import { seedCatalog } from './catalog.seed.js';
import { seedOrders, seedReviews } from './orders.seed.js';
import { seedUsers } from './users.seed.js';

/**
 * Resets the database and fills it with demo data: `npm run seed`.
 * WARNING: this deletes everything in the database named by MONGODB_URI.
 */
async function seed() {
  const credentials = readSeedCredentials();

  await connectDatabase();
  await dropAllCollections();
  // Recreate the indexes that were dropped with the collections before inserting anything.
  await Promise.all(Object.values(mongoose.models).map((Model) => Model.syncIndexes()));

  const { customers } = await seedUsers(credentials);
  const { categories, products } = await seedCatalog();
  const orders = await seedOrders({ customers, products });
  const reviewCount = await seedReviews(orders);

  logger.info(
    {
      users: customers.length + 1,
      categories: categories.length,
      products: products.length,
      orders: orders.length,
      reviews: reviewCount,
    },
    'Database seeded',
  );
  logger.info(`Admin login:    ${credentials.adminEmail}`);
  logger.info(`Customer login: ${customers[0].email}`);

  await disconnectDatabase();
}

/**
 * Empties the database one collection at a time. Dropping the whole database in one call
 * needs an admin role, which a hosted database user (MongoDB Atlas) normally does not have.
 */
async function dropAllCollections() {
  const collections = await mongoose.connection.db.collections();
  await Promise.all(collections.map((collection) => collection.drop()));
}

/** The seed credentials come from the environment, so no password lives in the repository. */
function readSeedCredentials() {
  const { SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD, SEED_CUSTOMER_PASSWORD } = process.env;

  if (!SEED_ADMIN_EMAIL || !SEED_ADMIN_PASSWORD || !SEED_CUSTOMER_PASSWORD) {
    throw new Error(
      'Set SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD and SEED_CUSTOMER_PASSWORD in .env before seeding',
    );
  }

  return {
    adminEmail: SEED_ADMIN_EMAIL,
    adminPassword: SEED_ADMIN_PASSWORD,
    customerPassword: SEED_CUSTOMER_PASSWORD,
  };
}

seed().catch(async (error) => {
  logger.fatal({ err: error }, 'Seeding failed');
  await disconnectDatabase();
  process.exit(1);
});
