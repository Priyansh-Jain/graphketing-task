import { useGuestCartStore } from './guestCartStore';

const cart = () => useGuestCartStore.getState();

describe('guest cart store', () => {
  beforeEach(() => cart().clear());

  it('adds a new product as its own line', () => {
    cart().addItem('mug', 2);

    expect(cart().items).toEqual([{ productId: 'mug', quantity: 2 }]);
  });

  it('adds to the quantity when the product is already in the cart', () => {
    cart().addItem('mug', 2);
    cart().addItem('mug', 3);

    expect(cart().items).toEqual([{ productId: 'mug', quantity: 5 }]);
  });

  it('sets the quantity of one line and removes a line', () => {
    cart().addItem('mug', 1);
    cart().addItem('lamp', 1);

    cart().setQuantity('lamp', 4);
    cart().removeItem('mug');

    expect(cart().items).toEqual([{ productId: 'lamp', quantity: 4 }]);
  });

  it('is saved to localStorage, so the cart survives a page reload', () => {
    cart().addItem('mug', 2);

    const saved = JSON.parse(localStorage.getItem('mini-store:guest-cart'));
    expect(saved.state.items).toEqual([{ productId: 'mug', quantity: 2 }]);
  });
});
