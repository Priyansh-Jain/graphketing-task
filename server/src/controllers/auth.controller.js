import * as authService from '../services/auth.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { clearRefreshCookie, readRefreshCookie, setRefreshCookie } from '../utils/refreshCookie.js';

/** The refresh token travels only in the httpOnly cookie; the JSON body carries the rest. */
function sendSession(res, { user, accessToken, refreshToken }, { statusCode, message } = {}) {
  setRefreshCookie(res, refreshToken);
  sendSuccess(res, { statusCode, message, data: { user, accessToken } });
}

export const register = asyncHandler(async (req, res) => {
  const session = await authService.register(req.body);
  sendSession(res, session, { statusCode: 201, message: 'Account created' });
});

export const login = asyncHandler(async (req, res) => {
  const session = await authService.login(req.body);
  sendSession(res, session, { message: 'Logged in' });
});

export const refresh = asyncHandler(async (req, res) => {
  const session = await authService.refreshSession(readRefreshCookie(req));
  sendSession(res, session);
});

export const logout = asyncHandler(async (req, res) => {
  await authService.logout(readRefreshCookie(req));
  clearRefreshCookie(res);
  sendSuccess(res, { message: 'Logged out' });
});

export const changePassword = asyncHandler(async (req, res) => {
  const session = await authService.changePassword(req.user.id, req.body);
  sendSession(res, session, { message: 'Password changed' });
});
