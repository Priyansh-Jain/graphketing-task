import { ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { useAddToCart } from '@/features/cart/hooks';

/** Quantity picker and "Add to cart" button on the product detail page. */
export function AddToCartPanel({ product }) {
  const [quantity, setQuantity] = useState(1);
  const addToCart = useAddToCart();

  if (product.stock === 0) {
    return (
      <Button size="lg" variant="secondary" disabled className="w-full sm:w-auto">
        Out of stock
      </Button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <QuantityStepper
        label="Quantity"
        value={quantity}
        max={product.stock}
        onChange={setQuantity}
      />
      <Button
        size="lg"
        className="flex-1 sm:flex-none"
        isLoading={addToCart.isPending}
        onClick={() => addToCart.mutate({ product, quantity }, { onSuccess: () => setQuantity(1) })}
      >
        {!addToCart.isPending && <ShoppingCart className="h-5 w-5" aria-hidden="true" />}
        Add to cart
      </Button>
    </div>
  );
}
