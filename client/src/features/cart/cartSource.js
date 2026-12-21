import * as cartApi from './api';
import { useGuestCartStore } from './guestCartStore';

/**
 * The cart has two homes. A signed-in user's cart is stored on the server;
 * a guest's cart is stored in localStorage and priced by the server.
 *
 * Both homes offer the same four operations, and every operation resolves to
 * the same server-priced cart view. Thanks to that, the hooks and components
 * of this feature never need to know which one is in use.
 */

const EMPTY_CART = { items: [], itemCount: 0, subtotal: 0, shipping: 0, total: 0 };

const accountCart = {
  fetch: cartApi.getCart,
  add: (product, quantity) => cartApi.addItem(product._id, quantity),
  setQuantity: cartApi.setItemQuantity,
  remove: cartApi.removeItem,
};

const guestCart = {
  fetch: quoteGuestCart,

  add: (product, quantity) => {
    // The server enforces stock for account carts; guests get the same rule here.
    const quantityInCart = guestItems().find((item) => item.productId === product._id)?.quantity;
    assertInStock(product, (quantityInCart ?? 0) + quantity);

    return changeGuestCart((store) => store.addItem(product._id, quantity));
  },

  setQuantity: (productId, quantity) =>
    changeGuestCart((store) => store.setQuantity(productId, quantity)),

  remove: (productId) => changeGuestCart((store) => store.removeItem(productId)),
};

export function getCartSource(isAuthenticated) {
  return isAuthenticated ? accountCart : guestCart;
}

function guestItems() {
  return useGuestCartStore.getState().items;
}

function quoteGuestCart() {
  const items = guestItems();
  return items.length === 0 ? Promise.resolve(EMPTY_CART) : cartApi.quoteCart(items);
}

/** Changes the local cart, then asks the server to price the result. Undone if pricing fails. */
async function changeGuestCart(applyChange) {
  const itemsBefore = guestItems();
  applyChange(useGuestCartStore.getState());

  try {
    return await quoteGuestCart();
  } catch (error) {
    useGuestCartStore.setState({ items: itemsBefore });
    throw error;
  }
}

function assertInStock(product, wantedQuantity) {
  if (wantedQuantity <= product.stock) return;

  throw new Error(
    product.stock === 0
      ? `"${product.name}" is out of stock`
      : `Only ${product.stock} of "${product.name}" left in stock`,
  );
}
