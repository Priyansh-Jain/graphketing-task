import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { paginate } from '../utils/pagination.js';
import { revokeSession } from './auth.service.js';

export async function updateProfile(userId, updates) {
  return User.findByIdAndUpdate(userId, updates, { returnDocument: 'after', runValidators: true });
}

/** Admin: every user, newest first, optionally filtered by name or email. */
export async function listUsers({ page, limit, search }) {
  const filter = {};
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: pattern }, { email: pattern }];
  }

  return paginate(User, { filter, page, limit });
}

/** Admin: activate or deactivate an account. Deactivating also ends the user's session. */
export async function setUserActive(userId, isActive, actingAdminId) {
  if (userId === actingAdminId) {
    throw ApiError.badRequest('You cannot change the status of your own account');
  }

  const user = await User.findByIdAndUpdate(userId, { isActive }, { returnDocument: 'after' });
  if (!user) throw ApiError.notFound('User not found');

  if (!isActive) await revokeSession(userId);

  return user;
}
