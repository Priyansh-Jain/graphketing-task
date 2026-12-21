import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { mergeGuestCartIntoAccount } from '@/features/cart/mergeGuestCart';
import { refreshSession } from '@/lib/apiClient';
import { useAuthStore } from '@/stores/authStore';
import * as authApi from './api';

/**
 * Restores the session once when the app starts. The access token lives in
 * memory only, so after a page reload it is fetched again with the refresh cookie.
 */
export function useRestoreSession() {
  useEffect(() => {
    const { isRestoring, clearSession } = useAuthStore.getState();

    // A guest has no refresh cookie, so the request is skipped: it could only answer 401.
    if (isRestoring) refreshSession().catch(clearSession);
  }, []);
}

/** What happens right after a successful login or registration. */
function useStartSession() {
  const queryClient = useQueryClient();

  return async (session) => {
    useAuthStore.getState().setSession(session);
    await mergeGuestCartIntoAccount();
    // Anything cached while signed out (the guest cart, review permissions) is now outdated.
    await queryClient.invalidateQueries();
  };
}

export function useLogin() {
  const startSession = useStartSession();
  return useMutation({ mutationFn: authApi.login, onSuccess: startSession });
}

export function useRegister() {
  const startSession = useStartSession();
  return useMutation({ mutationFn: authApi.register, onSuccess: startSession });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authApi.logout,
    // Sign out locally even if the request failed (for example while offline).
    onSettled: () => {
      useAuthStore.getState().clearSession();
      queryClient.clear(); // drop the previous user's cached orders, cart, ...
    },
  });
}

export function useUpdateProfile() {
  return useMutation({
    mutationFn: authApi.updateProfile,
    onSuccess: (user) => useAuthStore.getState().setUser(user),
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: authApi.changePassword,
    // The server answers with a fresh session (new tokens) for this device.
    onSuccess: (session) => useAuthStore.getState().setSession(session),
  });
}
