import { api, unwrap, unwrapPage } from '@/lib/apiClient';

// Dashboard
/** `{ totalRevenue, ordersToday, topProducts, lowStockProducts, revenueByDay }` */
export const getDashboardStats = () => api.get('/admin/stats').then(unwrap);

// Products (reading goes through the public catalogue API in features/products)
export const createProduct = (product) => api.post('/products', product).then(unwrap);
export const updateProduct = (productId, changes) =>
  api.patch(`/products/${productId}`, changes).then(unwrap);
export const updateStock = (productId, stock) =>
  api.patch(`/products/${productId}/stock`, { stock }).then(unwrap);
export const deleteProduct = (productId) => api.delete(`/products/${productId}`);

/** Uploads image files and resolves to `{ urls }`, the addresses they are now served from. */
export function uploadImages(files) {
  const formData = new FormData();
  files.forEach((file) => formData.append('images', file));

  return api.post('/uploads/images', formData).then(unwrap);
}

// Orders
/** @param {{ status?: string, from?: string, to?: string, page: number }} params Dates as YYYY-MM-DD */
export const listOrders = (params) => api.get('/admin/orders', { params }).then(unwrapPage);
export const advanceOrderStatus = (orderId, status) =>
  api.patch(`/admin/orders/${orderId}/status`, { status }).then(unwrap);

// Users
export const listUsers = (params) => api.get('/admin/users', { params }).then(unwrapPage);
export const setUserActive = (userId, isActive) =>
  api.patch(`/admin/users/${userId}/status`, { isActive }).then(unwrap);
