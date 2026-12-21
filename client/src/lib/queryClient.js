import { QueryClient } from '@tanstack/react-query';
import { isClientError } from '@/lib/errors';

/** React Query owns all server state (products, cart, orders, ...). */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000,
      refetchOnWindowFocus: false,
      // A 404 or 403 will not fix itself; only retry network and server failures, once.
      retry: (failureCount, error) => !isClientError(error) && failureCount < 1,
    },
  },
});
