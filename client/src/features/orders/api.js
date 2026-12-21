import { api, unwrap, unwrapPage } from '@/lib/apiClient';

/** Turns the server cart into a pending order. Resolves to the order. */
export const placeOrder = (shippingAddress) =>
  api.post('/orders', { shippingAddress }).then(unwrap);

/** The signed-in user's orders, newest first: `{ items, pagination }`. */
export const listMyOrders = (page) =>
  api.get('/orders', { params: { page, limit: 10 } }).then(unwrapPage);

export const getOrder = (orderId) => api.get(`/orders/${orderId}`).then(unwrap);
export const cancelOrder = (orderId) => api.post(`/orders/${orderId}/cancel`).then(unwrap);

/** Resolves to `{ clientSecret }`, which Stripe needs to show the payment form. */
export const createPaymentIntent = (orderId) =>
  api.post(`/orders/${orderId}/payment-intent`).then(unwrap);
