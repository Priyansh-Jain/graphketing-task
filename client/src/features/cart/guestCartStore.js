import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * The cart of a visitor who is not signed in, saved in localStorage.
 * It holds only product ids and quantities: names and prices always come
 * from the server (see `quoteCart`), so they cannot go stale or be tampered with.
 */
export const useGuestCartStore = create(
  persist(
    (set) => ({
      /** @type {{ productId: string, quantity: number }[]} */
      items: [],

      addItem: (productId, quantity) =>
        set(({ items }) => {
          const isInCart = items.some((item) => item.productId === productId);
          return {
            items: isInCart
              ? items.map((item) =>
                  item.productId === productId
                    ? { ...item, quantity: item.quantity + quantity }
                    : item,
                )
              : [...items, { productId, quantity }],
          };
        }),

      setQuantity: (productId, quantity) =>
        set(({ items }) => ({
          items: items.map((item) => (item.productId === productId ? { ...item, quantity } : item)),
        })),

      removeItem: (productId) =>
        set(({ items }) => ({ items: items.filter((item) => item.productId !== productId) })),

      clear: () => set({ items: [] }),
    }),
    { name: 'mini-store:guest-cart' },
  ),
);
