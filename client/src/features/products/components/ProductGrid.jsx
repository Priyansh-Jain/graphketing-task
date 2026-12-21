import clsx from 'clsx';
import { Skeleton } from '@/components/ui/Skeleton';
import { ProductCard } from './ProductCard';

const GRID = 'grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3';
const COLUMNS = { 3: '', 4: 'lg:grid-cols-4' };

/** How many cards are visible without scrolling; their images are loaded eagerly. */
const ABOVE_THE_FOLD = 4;

/**
 * @param {{ products: object[], columns?: 3 | 4, prioritizeFirstRow?: boolean }} props
 */
export function ProductGrid({ products, columns = 4, prioritizeFirstRow = false }) {
  return (
    <ul className={clsx(GRID, COLUMNS[columns])}>
      {products.map((product, index) => (
        <li key={product._id} className="flex [&>*]:w-full">
          <ProductCard product={product} priority={prioritizeFirstRow && index < ABOVE_THE_FOLD} />
        </li>
      ))}
    </ul>
  );
}

/** Placeholder with the same shape as the grid, shown while products load. */
export function ProductGridSkeleton({ count = 8, columns = 4 }) {
  return (
    <div className={clsx(GRID, COLUMNS[columns])} aria-busy="true" aria-label="Loading products">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="rounded-xl border border-slate-200 bg-white p-3">
          <Skeleton className="aspect-square w-full" />
          <Skeleton className="mt-3 h-4 w-4/5" />
          <Skeleton className="mt-2 h-4 w-2/5" />
          <Skeleton className="mt-3 h-8 w-full" />
        </div>
      ))}
    </div>
  );
}
