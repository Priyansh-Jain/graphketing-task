import { api, unwrap } from '@/lib/apiClient';

/** Each of these resolves to a session: `{ user, accessToken }`. */
export const register = (details) => api.post('/auth/register', details).then(unwrap);
export const login = (credentials) => api.post('/auth/login', credentials).then(unwrap);
export const changePassword = (passwords) =>
  api.post('/auth/change-password', passwords).then(unwrap);

export const logout = () => api.post('/auth/logout');

/** Resolves to the updated user. */
export const updateProfile = (changes) => api.patch('/users/me', changes).then(unwrap);
