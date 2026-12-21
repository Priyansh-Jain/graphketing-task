import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { getErrorMessage } from '@/lib/errors';
import { selectIsAuthenticated, useAuthStore } from '@/stores/authStore';
import { useUiStore } from '@/stores/uiStore';
import { getCartSource } from './cartSource';
import { withQuantity } from './optimisticCart';

const CART_MUTATION_KEY = ['cart-mutation'];

/** Where the current visitor's cart lives, and the React Query key it is cached under. */
function useCartSource() {
  const isAuthenticated = useAuthStore(selectIsAuthenticated);

  return {
    source: getCartSource(isAuthenticated),
    queryKey: ['cart', isAuthenticated ? 'account' : 'guest'],
  };
}

/** The current cart, priced by the server. Works the same for guests and signed-in users. */
export function useCart() {
  const { source, queryKey } = useCartSource();
  return useQuery({ queryKey, queryFn: source.fetch });
}

export function useAddToCart() {
  const { source, queryKey } = useCartSource();
  const queryClient = useQueryClient();
  const openCartDrawer = useUiStore((state) => state.openCartDrawer);

  return useMutation({
    mutationKey: CART_MUTATION_KEY,
    mutationFn: ({ product, quantity = 1 }) => source.add(product, quantity),
    onSuccess: (cart) => {
      queryClient.setQueryData(queryKey, cart);
      openCartDrawer();
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

/**
 * Changes the quantity of one cart line with an optimistic update:
 * the screen changes at once, and is rolled back with a toast if the API refuses.
 */
export function useSetCartQuantity() {
  const { source, queryKey } = useCartSource();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: CART_MUTATION_KEY,
    mutationFn: ({ productId, quantity }) => source.setQuantity(productId, quantity),

    onMutate: async ({ productId, quantity }) => {
      // Stop an in-flight refetch from overwriting the optimistic value.
      await queryClient.cancelQueries({ queryKey });

      const previousCart = queryClient.getQueryData(queryKey);
      queryClient.setQueryData(queryKey, withQuantity(previousCart, productId, quantity));

      return { previousCart };
    },

    onError: (error, _variables, context) => {
      queryClient.setQueryData(queryKey, context.previousCart);
      toast.error(getErrorMessage(error));
    },

    onSettled: () => {
      // After quick repeated clicks, sync with the server once, when the last change is done.
      const isLastPendingChange = queryClient.isMutating({ mutationKey: CART_MUTATION_KEY }) === 1;
      if (isLastPendingChange) queryClient.invalidateQueries({ queryKey });
    },
  });
}

export function useRemoveFromCart() {
  const { source, queryKey } = useCartSource();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: CART_MUTATION_KEY,
    mutationFn: (productId) => source.remove(productId),
    onSuccess: (cart) => queryClient.setQueryData(queryKey, cart),
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}
