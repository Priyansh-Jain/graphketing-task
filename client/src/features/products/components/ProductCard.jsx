import { ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { RatingStars } from '@/components/ui/RatingStars';
import { useAddToCart } from '@/features/cart/hooks';
import { formatMoney } from '@/lib/format';
import { LOW_STOCK_THRESHOLD } from '@/lib/constants';
import { ProductImage } from './ProductImage';

/**
 * One product in a grid.
 * @param {{ product: object, priority?: boolean }} props `priority` loads the image eagerly (first row).
 */
export function ProductCard({ product, priority = false }) {
  const addToCart = useAddToCart();
  const isSoldOut = product.stock === 0;
  const isLowStock = !isSoldOut && product.stock < LOW_STOCK_THRESHOLD;

  return (
    <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-3 transition-shadow hover:shadow-md">
      <Link to={`/products/${product.slug}`} tabIndex={-1} aria-hidden="true">
        <ProductImage src={product.images[0]} alt="" priority={priority} />
      </Link>

      <div className="mt-3 flex flex-1 flex-col">
        <h3 className="line-clamp-2 min-h-10 text-sm font-medium text-slate-900">
          <Link to={`/products/${product.slug}`} className="hover:underline">
            {product.name}
          </Link>
        </h3>

        <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
          <RatingStars rating={product.avgRating} className="h-3.5 w-3.5" />
          <span>({product.reviewCount})</span>
        </div>

        <div className="mt-2 flex items-baseline justify-between gap-2">
          <p className="text-base font-semibold tabular-nums">{formatMoney(product.price)}</p>
          {isLowStock && (
            <p className="text-xs font-medium text-amber-800">Only {product.stock} left</p>
          )}
        </div>

        <Button
          size="sm"
          variant={isSoldOut ? 'secondary' : 'primary'}
          className="mt-3 w-full"
          disabled={isSoldOut}
          isLoading={addToCart.isPending}
          onClick={() => addToCart.mutate({ product })}
          aria-label={isSoldOut ? `${product.name} is out of stock` : `Add ${product.name} to cart`}
        >
          {!addToCart.isPending && !isSoldOut && (
            <ShoppingCart className="h-4 w-4" aria-hidden="true" />
          )}
          {isSoldOut ? 'Out of stock' : 'Add to cart'}
        </Button>
      </div>
    </article>
  );
}
