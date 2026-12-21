import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { orderKeys } from '@/features/orders/hooks';
import { productKeys } from '@/features/products/hooks';
import * as adminApi from './api';

const adminKeys = {
  all: ['admin'],
  stats: ['admin', 'stats'],
  orders: (params) => ['admin', 'orders', params],
  users: (params) => ['admin', 'users', params],
};

// ---------- Dashboard ----------

export function useDashboardStats() {
  return useQuery({ queryKey: adminKeys.stats, queryFn: adminApi.getDashboardStats });
}

// ---------- Products ----------

/** After any product change, the store pages and the dashboard (low stock) are out of date. */
function useProductMutation(mutationFn) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: productKeys.all }),
        queryClient.invalidateQueries({ queryKey: adminKeys.stats }),
      ]),
  });
}

/** Creates a product, or updates it when `productId` is given. */
export function useSaveProduct(productId) {
  return useProductMutation((product) =>
    productId ? adminApi.updateProduct(productId, product) : adminApi.createProduct(product),
  );
}

export function useUpdateStock() {
  return useProductMutation(({ productId, stock }) => adminApi.updateStock(productId, stock));
}

export function useDeleteProduct() {
  return useProductMutation(adminApi.deleteProduct);
}

export function useUploadImages() {
  return useMutation({ mutationFn: adminApi.uploadImages });
}

// ---------- Orders ----------

export function useAdminOrders(params) {
  return useQuery({
    queryKey: adminKeys.orders(params),
    queryFn: () => adminApi.listOrders(params),
    placeholderData: keepPreviousData,
  });
}

export function useAdvanceOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ orderId, status }) => adminApi.advanceOrderStatus(orderId, status),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: adminKeys.all }),
        queryClient.invalidateQueries({ queryKey: orderKeys.all }),
      ]),
  });
}

// ---------- Users ----------

export function useUsers(params) {
  return useQuery({
    queryKey: adminKeys.users(params),
    queryFn: () => adminApi.listUsers(params),
    placeholderData: keepPreviousData,
  });
}

export function useSetUserActive() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, isActive }) => adminApi.setUserActive(userId, isActive),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'users'] }),
  });
}
