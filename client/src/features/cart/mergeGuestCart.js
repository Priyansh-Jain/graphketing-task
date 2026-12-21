import toast from 'react-hot-toast';
import * as cartApi from './api';
import { useGuestCartStore } from './guestCartStore';

/**
 * Called right after login or registration: moves whatever the visitor put in
 * their cart as a guest into their account cart on the server.
 */
export async function mergeGuestCartIntoAccount() {
  const { items, clear } = useGuestCartStore.getState();
  if (items.length === 0) return;

  try {
    await cartApi.mergeGuestCart(items);
    clear();
  } catch {
    // Logging in still succeeded. The guest items stay in localStorage for the next attempt.
    toast.error('We could not move your cart items into your account.');
  }
}
