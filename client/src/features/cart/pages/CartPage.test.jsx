import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { buildApiError, buildCart, buildProduct } from '@/test/factories';
import { renderWithProviders } from '@/test/renderWithProviders';
import { useAuthStore } from '@/stores/authStore';
import * as cartApi from '../api';
import CartPage from './CartPage';

// The network layer is replaced; everything above it (hooks, cache, components) is real.
vi.mock('../api');

const mug = buildProduct({ name: 'Ceramic Mug', price: 1250, stock: 5 });
const lamp = buildProduct({ name: 'Desk Lamp', price: 4000, stock: 1 });

/** Signs a customer in, so the page uses the server cart (and therefore the mocked API). */
function signIn() {
  useAuthStore.getState().setSession({
    user: { _id: 'user-1', name: 'Test Customer', role: 'customer' },
    accessToken: 'test-token',
  });
}

/** A promise the test settles by hand, to look at the screen while a request is "in flight". */
function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((onResolve, onReject) => {
    resolve = onResolve;
    reject = onReject;
  });
  return { promise, resolve, reject };
}

const orderSummary = () => within(screen.getByRole('region', { name: 'Order summary' }));

describe('CartPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    signIn();
  });

  it('shows the empty state with a link to the products when the cart is empty', async () => {
    cartApi.getCart.mockResolvedValue(buildCart());

    renderWithProviders(<CartPage />);

    expect(await screen.findByText('Your cart is empty')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Browse products' })).toHaveAttribute(
      'href',
      '/products',
    );
  });

  it('lists the items with the totals calculated by the server', async () => {
    cartApi.getCart.mockResolvedValue(
      buildCart([
        { product: mug, quantity: 2 },
        { product: lamp, quantity: 1 },
      ]),
    );

    renderWithProviders(<CartPage />);

    expect(await screen.findByText('Ceramic Mug')).toBeInTheDocument();
    expect(screen.getByText('Desk Lamp')).toBeInTheDocument();
    expect(orderSummary().getByText('$65.00')).toBeInTheDocument(); // subtotal
    expect(orderSummary().getByText('$4.99')).toBeInTheDocument(); // shipping
    expect(orderSummary().getByText('$69.99')).toBeInTheDocument(); // total
    expect(screen.getByRole('link', { name: 'Proceed to checkout' })).toBeInTheDocument();
  });

  it('does not let the quantity go above the stock', async () => {
    cartApi.getCart.mockResolvedValue(buildCart([{ product: lamp, quantity: 1 }]));

    renderWithProviders(<CartPage />);

    expect(await screen.findByRole('button', { name: 'Increase quantity' })).toBeDisabled();
  });

  it('shows a new quantity immediately, before the server has answered', async () => {
    const request = deferred();
    cartApi.getCart.mockResolvedValue(buildCart([{ product: mug, quantity: 1 }]));
    cartApi.setItemQuantity.mockReturnValue(request.promise);

    renderWithProviders(<CartPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Increase quantity' }));

    // The request is still pending, yet the screen already shows 2 mugs for $25.00.
    expect(cartApi.setItemQuantity).toHaveBeenCalledWith(mug._id, 2);
    expect(await orderSummary().findByText('$25.00')).toBeInTheDocument();

    request.resolve(buildCart([{ product: mug, quantity: 2 }]));
  });

  it('rolls the quantity back and shows the reason when the server refuses the change', async () => {
    cartApi.getCart
      .mockResolvedValueOnce(buildCart([{ product: mug, quantity: 1 }]))
      // The refetch that follows never answers, so only the rollback can restore the screen.
      .mockReturnValue(new Promise(() => {}));
    cartApi.setItemQuantity.mockRejectedValue(
      buildApiError(409, 'Only 1 of "Ceramic Mug" left in stock'),
    );

    renderWithProviders(<CartPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Increase quantity' }));

    expect(await screen.findByText('Only 1 of "Ceramic Mug" left in stock')).toBeInTheDocument();
    await waitFor(() => expect(orderSummary().getByText('$12.50')).toBeInTheDocument());
  });

  it('removes an item and shows the cart the server sends back', async () => {
    cartApi.getCart.mockResolvedValue(
      buildCart([
        { product: mug, quantity: 1 },
        { product: lamp, quantity: 1 },
      ]),
    );
    cartApi.removeItem.mockResolvedValue(buildCart([{ product: lamp, quantity: 1 }]));

    renderWithProviders(<CartPage />);
    await userEvent.click(
      await screen.findByRole('button', { name: 'Remove Ceramic Mug from cart' }),
    );

    await waitFor(() => expect(screen.queryByText('Ceramic Mug')).not.toBeInTheDocument());
    expect(cartApi.removeItem).toHaveBeenCalledWith(mug._id);
    expect(screen.getByText('Desk Lamp')).toBeInTheDocument();
  });

  it('shows an error with a retry button when the cart cannot be loaded', async () => {
    cartApi.getCart.mockRejectedValue(buildApiError(500, 'Something went wrong on our side'));

    renderWithProviders(<CartPage />);

    expect(await screen.findByText('Something went wrong on our side')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });
});
