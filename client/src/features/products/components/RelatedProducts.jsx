import { useRelatedProducts } from '../hooks';
import { ProductGrid, ProductGridSkeleton } from './ProductGrid';

const RELATED_COUNT = 4;

/**
 * "You may also like": other products from the same category.
 * This section is a nice-to-have, so when it fails or is empty it simply is not shown.
 */
export function RelatedProducts({ slug }) {
  const { data: products, isPending, isError } = useRelatedProducts(slug);

  if (isError || products?.length === 0) return null;

  return (
    <section aria-labelledby="related-heading" className="mt-12">
      <h2 id="related-heading" className="mb-4 text-xl font-bold tracking-tight">
        You may also like
      </h2>
      {isPending ? (
        <ProductGridSkeleton count={RELATED_COUNT} />
      ) : (
        <ProductGrid products={products} />
      )}
    </section>
  );
}
