import { buildCart, buildProduct } from '@/test/factories';
import { withQuantity } from './optimisticCart';

describe('withQuantity', () => {
  const mug = buildProduct({ price: 1250 });
  const lamp = buildProduct({ price: 4000 });
  const cart = buildCart([
    { product: mug, quantity: 1 },
    { product: lamp, quantity: 2 },
  ]);

  it('recalculates the line, the subtotal, the item count and the total', () => {
    const updated = withQuantity(cart, mug._id, 3);

    expect(updated.items[0]).toMatchObject({ quantity: 3, lineTotal: 3750 });
    expect(updated.subtotal).toBe(3750 + 8000);
    expect(updated.itemCount).toBe(5);
    expect(updated.total).toBe(3750 + 8000 + cart.shipping);
  });

  it('leaves the other lines and the original cart untouched', () => {
    const updated = withQuantity(cart, mug._id, 3);

    expect(updated.items[1]).toBe(cart.items[1]);
    expect(cart.items[0].quantity).toBe(1);
  });
});
