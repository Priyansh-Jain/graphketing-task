import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { hashPassword, verifyPassword } from '../utils/password.js';
import {
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/tokens.js';

/**
 * A session is what the client receives after authenticating:
 * `{ user, accessToken, refreshToken }`. The controller puts the refresh
 * token in an httpOnly cookie and returns the rest as JSON.
 */

export async function register({ name, email, password }) {
  if (await User.exists({ email })) {
    throw ApiError.conflict('An account with this email already exists');
  }

  const user = await User.create({ name, email, passwordHash: await hashPassword(password) });
  return startSession(user);
}

export async function login({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');

  // Same message for "no such user" and "wrong password", so emails cannot be enumerated.
  const passwordMatches = user ? await verifyPassword(password, user.passwordHash) : false;
  if (!passwordMatches) throw ApiError.unauthorized('Invalid email or password');

  if (!user.isActive) throw ApiError.forbidden('This account has been deactivated');

  return startSession(user);
}

/**
 * Exchanges a refresh token for a new session and rotates the token:
 * every refresh token can be used exactly once.
 */
export async function refreshSession(refreshToken) {
  if (!refreshToken) throw ApiError.unauthorized('No active session');

  const { sub: userId } = verifyRefreshToken(refreshToken);
  const nextRefreshToken = signRefreshToken(userId);

  // Atomic compare-and-swap: succeeds only if the presented token is still the current one.
  const user = await User.findOneAndUpdate(
    { _id: userId, isActive: true, refreshTokenHash: hashToken(refreshToken) },
    { refreshTokenHash: hashToken(nextRefreshToken) },
    { returnDocument: 'after' },
  );

  if (!user) {
    // A validly signed token that is no longer current has already been used once.
    // That can mean it was stolen, so the whole session is revoked.
    await revokeSession(userId);
    throw ApiError.unauthorized('Your session has expired. Please log in again.');
  }

  return { user, accessToken: signAccessToken(user), refreshToken: nextRefreshToken };
}

export async function logout(refreshToken) {
  if (!refreshToken) return;
  await User.updateOne(
    { refreshTokenHash: hashToken(refreshToken) },
    { $unset: { refreshTokenHash: 1 } },
  );
}

export async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await User.findById(userId).select('+passwordHash');

  if (!(await verifyPassword(currentPassword, user.passwordHash))) {
    throw ApiError.badRequest('Current password is incorrect', [
      { field: 'currentPassword', message: 'Current password is incorrect' },
    ]);
  }

  user.passwordHash = await hashPassword(newPassword);
  await user.save();

  // A fresh session replaces the stored refresh token, which signs out any other device.
  return startSession(user);
}

/** Invalidates the user's refresh token, so no new access tokens can be issued. */
export async function revokeSession(userId) {
  await User.updateOne({ _id: userId }, { $unset: { refreshTokenHash: 1 } });
}

async function startSession(user) {
  const refreshToken = signRefreshToken(user._id);
  await User.updateOne({ _id: user._id }, { refreshTokenHash: hashToken(refreshToken) });

  return { user, accessToken: signAccessToken(user), refreshToken };
}
