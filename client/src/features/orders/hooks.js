import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { productKeys } from '@/features/products/hooks';
import * as ordersApi from './api';

export const orderKeys = {
  all: ['orders'],
  list: (page) => ['orders', 'list', page],
  detail: (orderId) => ['orders', 'detail', orderId],
};

export function useMyOrders(page) {
  return useQuery({
    queryKey: orderKeys.list(page),
    queryFn: () => ordersApi.listMyOrders(page),
    placeholderData: keepPreviousData,
  });
}

/**
 * @param {string} orderId
 * @param {object} [options] Extra React Query options, for example `refetchInterval` to poll.
 */
export function useOrder(orderId, options) {
  return useQuery({
    queryKey: orderKeys.detail(orderId),
    queryFn: () => ordersApi.getOrder(orderId),
    ...options,
  });
}

export function usePlaceOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ordersApi.placeOrder,
    // Placing an order empties the cart, lowers stock and adds to the order history.
    onSuccess: () => invalidateOrdersAndStock(queryClient, { cartToo: true }),
  });
}

export function useCancelOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ordersApi.cancelOrder,
    // The order changed status and its items went back into stock.
    onSuccess: () => invalidateOrdersAndStock(queryClient),
  });
}

function invalidateOrdersAndStock(queryClient, { cartToo = false } = {}) {
  queryClient.invalidateQueries({ queryKey: orderKeys.all });
  queryClient.invalidateQueries({ queryKey: productKeys.all });
  if (cartToo) queryClient.invalidateQueries({ queryKey: ['cart'] });
}
