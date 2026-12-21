import axios from 'axios';
import { env } from '@/lib/env';
import { useAuthStore } from '@/stores/authStore';

/**
 * The one Axios instance every API call goes through.
 *
 * - Adds the access token to each request.
 * - When a request fails with 401 (the 15-minute access token expired), it
 *   refreshes the session once and repeats the original request, so the
 *   person using the app never notices.
 */
export const api = axios.create({
  baseURL: env.apiUrl,
  withCredentials: true, // send the httpOnly refresh cookie
});

/** A 401 from these endpoints is a real answer (wrong password, no session), not an expired token. */
const NEVER_REFRESH_FOR = ['/auth/login', '/auth/register', '/auth/refresh'];

api.interceptors.request.use((config) => {
  const { accessToken } = useAuthStore.getState();
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

let refreshInFlight = null;

/**
 * Exchanges the refresh cookie for a new session and stores it.
 *
 * A refresh token works exactly once, so two refreshes running side by side
 * would invalidate each other. Two things prevent that:
 * - callers in this tab that arrive while a refresh is running share that one request;
 * - a browser-wide lock makes other tabs wait their turn (they then send the new cookie).
 */
export function refreshSession() {
  refreshInFlight ??= oneTabAtATime(() => api.post('/auth/refresh'))
    .then((response) => useAuthStore.getState().setSession(response.data.data))
    .finally(() => {
      refreshInFlight = null;
    });

  return refreshInFlight;
}

function oneTabAtATime(task) {
  // The Web Locks API is in every current browser; without it we simply run the task.
  return navigator.locks ? navigator.locks.request('mini-store:refresh-session', task) : task();
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const tokenExpired =
      error.response?.status === 401 &&
      !originalRequest._retried &&
      !NEVER_REFRESH_FOR.includes(originalRequest.url);

    if (!tokenExpired) throw error;

    originalRequest._retried = true; // refresh at most once per request

    try {
      await refreshSession();
    } catch {
      useAuthStore.getState().clearSession();
      throw error;
    }

    return api(originalRequest);
  },
);

/**
 * Every API response is `{ success, message?, data?, pagination? }`.
 * These helpers pick out the part a caller needs:
 *
 *   api.get('/products/slug').then(unwrap)      // the product
 *   api.get('/products').then(unwrapPage)       // { items, pagination }
 */
export const unwrap = (response) => response.data.data;

export const unwrapPage = (response) => ({
  items: response.data.data,
  pagination: response.data.pagination,
});
