import { Link } from 'react-router-dom';
import { ProductImage } from '@/features/products/components/ProductImage';
import { formatMoney } from '@/lib/format';

/**
 * The lines of an order (or of a cart about to become one).
 * Build `items` with `fromOrder` or `fromCart` (see ../orderLines.js).
 */
export function OrderItems({ items }) {
  return (
    <ul className="divide-y divide-slate-200">
      {items.map((item) => (
        <li key={item.id} className="flex items-center gap-3 py-3">
          <div className="w-14 shrink-0">
            <ProductImage src={item.image} alt="" size={56} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 text-sm font-medium">
              {item.href ? (
                <Link to={item.href} className="hover:underline">
                  {item.name}
                </Link>
              ) : (
                item.name
              )}
            </p>
            <p className="text-sm text-slate-600">
              {item.quantity} × {formatMoney(item.price)}
            </p>
          </div>
          <p className="text-sm font-semibold tabular-nums">
            {formatMoney(item.price * item.quantity)}
          </p>
        </li>
      ))}
    </ul>
  );
}
