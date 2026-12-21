import { create } from 'zustand';
import { ROLES } from '@/lib/constants';

/**
 * A non-secret marker that a refresh cookie probably exists in this browser.
 * It only decides whether it is worth asking the server to restore the
 * session when the page loads. No token is ever written to localStorage.
 */
const SESSION_HINT_KEY = 'mini-store:has-session';
const hasSessionHint = () => localStorage.getItem(SESSION_HINT_KEY) === 'true';

/**
 * Who is signed in. This is client state, so it lives in Zustand (not React Query).
 *
 * The access token is kept in memory only, so a script injected into the page
 * cannot read it from storage. After a page reload the session is restored
 * from the httpOnly refresh cookie (see `useRestoreSession`).
 */
export const useAuthStore = create((set) => ({
  user: null,
  accessToken: null,
  /** True while the session is restored after a page load. A guest has nothing to restore. */
  isRestoring: hasSessionHint(),

  setSession: ({ user, accessToken }) => {
    localStorage.setItem(SESSION_HINT_KEY, 'true');
    set({ user, accessToken, isRestoring: false });
  },

  setUser: (user) => set({ user }),

  clearSession: () => {
    localStorage.removeItem(SESSION_HINT_KEY);
    set({ user: null, accessToken: null, isRestoring: false });
  },
}));

// Selectors, so components subscribe to exactly the slice they need.
export const selectUser = (state) => state.user;
export const selectIsAuthenticated = (state) => state.user !== null;
export const selectIsAdmin = (state) => state.user?.role === ROLES.ADMIN;
export const selectIsRestoring = (state) => state.isRestoring;
