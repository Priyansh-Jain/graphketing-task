import { Link } from 'react-router-dom';
import { ErrorState } from '@/components/ui/ErrorState';
import { ProductGrid, ProductGridSkeleton } from '@/features/products/components/ProductGrid';
import { useProducts } from '@/features/products/hooks';

/** "Featured" means the best rated products that can be bought right now. */
const FEATURED_QUERY = { sort: 'rating', inStock: true, limit: 8 };

export function FeaturedProducts() {
  const { data, isPending, isError, error, refetch } = useProducts(FEATURED_QUERY);

  return (
    <section aria-labelledby="featured-heading" className="mt-10">
      <div className="mb-4 flex items-baseline justify-between">
        <h2 id="featured-heading" className="text-xl font-bold tracking-tight">
          Featured products
        </h2>
        <Link
          to="/products?sort=rating"
          className="text-sm font-medium text-brand-700 hover:underline"
        >
          View all
        </Link>
      </div>

      {isPending && <ProductGridSkeleton count={FEATURED_QUERY.limit} />}
      {isError && <ErrorState error={error} onRetry={refetch} />}
      {data && <ProductGrid products={data.items} prioritizeFirstRow />}
    </section>
  );
}
