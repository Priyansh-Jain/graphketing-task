import { Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { ProductImage } from '@/features/products/components/ProductImage';
import { formatMoney } from '@/lib/format';
import { useRemoveFromCart, useSetCartQuantity } from '../hooks';

/** One product in the cart: photo, name, quantity controls, line total and a remove button. */
export function CartLineItem({ item }) {
  const { product, quantity, lineTotal } = item;
  const setQuantity = useSetCartQuantity();
  const removeFromCart = useRemoveFromCart();

  const exceedsStock = quantity > product.stock;

  return (
    <li className="flex gap-3 py-4">
      <Link to={`/products/${product.slug}`} className="w-20 shrink-0">
        <ProductImage src={product.image} alt={product.name} size={80} />
      </Link>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <Link
            to={`/products/${product.slug}`}
            className="line-clamp-2 text-sm font-medium text-slate-900 hover:underline"
          >
            {product.name}
          </Link>
          <p className="shrink-0 text-sm font-semibold tabular-nums">{formatMoney(lineTotal)}</p>
        </div>

        <p className="mt-0.5 text-sm text-slate-600">{formatMoney(product.price)} each</p>

        {exceedsStock && (
          <p role="alert" className="mt-1 text-sm font-medium text-red-700">
            {product.stock === 0 ? 'Out of stock' : `Only ${product.stock} left in stock`}
          </p>
        )}

        <div className="mt-2 flex items-center justify-between">
          <QuantityStepper
            label={`Quantity of ${product.name}`}
            value={quantity}
            max={product.stock}
            onChange={(newQuantity) =>
              setQuantity.mutate({ productId: product._id, quantity: newQuantity })
            }
          />
          <button
            type="button"
            onClick={() => removeFromCart.mutate(product._id)}
            disabled={removeFromCart.isPending}
            aria-label={`Remove ${product.name} from cart`}
            className="rounded-lg p-2 text-slate-600 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </li>
  );
}
