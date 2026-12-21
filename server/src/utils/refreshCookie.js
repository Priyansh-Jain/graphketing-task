import { AUTH } from '../config/constants.js';
import { env } from '../config/env.js';

const DAY_IN_MS = 24 * 60 * 60 * 1000;

const cookieOptions = {
  httpOnly: true, // not readable by JavaScript, so XSS cannot steal it
  secure: env.isProduction, // HTTPS only in production (local development runs on http)
  sameSite: 'strict', // never sent on cross-site requests, which blocks CSRF
  path: '/api/auth', // the browser only sends it to the auth endpoints
};

export function setRefreshCookie(res, refreshToken) {
  res.cookie(AUTH.REFRESH_COOKIE_NAME, refreshToken, {
    ...cookieOptions,
    maxAge: AUTH.REFRESH_TOKEN_TTL_DAYS * DAY_IN_MS,
  });
}

export function clearRefreshCookie(res) {
  res.clearCookie(AUTH.REFRESH_COOKIE_NAME, cookieOptions);
}

export function readRefreshCookie(req) {
  return req.cookies[AUTH.REFRESH_COOKIE_NAME];
}
