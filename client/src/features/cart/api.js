import { api, unwrap } from '@/lib/apiClient';

/**
 * Every call resolves to the same "cart view", always priced by the server:
 * `{ items: [{ product, quantity, lineTotal }], itemCount, subtotal, shipping, total }`
 */

// The cart of a signed-in user, stored on the server.
export const getCart = () => api.get('/cart').then(unwrap);
export const addItem = (productId, quantity) =>
  api.post('/cart/items', { productId, quantity }).then(unwrap);
export const setItemQuantity = (productId, quantity) =>
  api.patch(`/cart/items/${productId}`, { quantity }).then(unwrap);
export const removeItem = (productId) => api.delete(`/cart/items/${productId}`).then(unwrap);

// A guest's cart lives in the browser; the server only prices it or merges it after login.
export const quoteCart = (items) => api.post('/cart/quote', { items }).then(unwrap);
export const mergeGuestCart = (items) => api.post('/cart/merge', { items }).then(unwrap);
