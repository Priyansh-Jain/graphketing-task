import { ROLES } from '../config/constants.js';
import { User } from '../models/User.js';
import { hashPassword } from '../utils/password.js';

const DEMO_ADDRESS = {
  line1: '221B Baker Street',
  city: 'San Francisco',
  state: 'CA',
  postalCode: '94107',
  country: 'United States',
};

const DEMO_CUSTOMERS = [
  { name: 'Demo Customer', email: 'customer@ministore.dev' },
  { name: 'Aarav Sharma', email: 'aarav@ministore.dev' },
  { name: 'Maya Patel', email: 'maya@ministore.dev' },
];

/** Creates the admin account and a few demo customers. */
export async function seedUsers({ adminEmail, adminPassword, customerPassword }) {
  const admin = await User.create({
    name: 'Store Admin',
    email: adminEmail,
    passwordHash: await hashPassword(adminPassword),
    role: ROLES.ADMIN,
  });

  const customerPasswordHash = await hashPassword(customerPassword);
  const customers = await User.create(
    DEMO_CUSTOMERS.map((customer) => ({
      ...customer,
      passwordHash: customerPasswordHash,
      address: DEMO_ADDRESS,
    })),
  );

  return { admin, customers };
}
