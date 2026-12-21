import { PackageX } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ButtonLink } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { RatingStars } from '@/components/ui/RatingStars';
import { Skeleton } from '@/components/ui/Skeleton';
import { ProductReviews } from '@/features/reviews/components/ProductReviews';
import { usePageTitle } from '@/hooks/usePageTitle';
import { formatMoney } from '@/lib/format';
import { AddToCartPanel } from '../components/AddToCartPanel';
import { ProductGallery } from '../components/ProductGallery';
import { RelatedProducts } from '../components/RelatedProducts';
import { StockStatus } from '../components/StockStatus';
import { useProduct } from '../hooks';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const { data: product, isPending, isError, error, refetch } = useProduct(slug);
  usePageTitle(product?.name);

  if (isPending) return <ProductDetailSkeleton />;

  if (isError) {
    if (error.response?.status === 404) return <ProductNotFound />;
    return <ErrorState error={error} onRetry={refetch} />;
  }

  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-slate-600">
        <Link to="/products" className="hover:underline">
          Products
        </Link>
        <span aria-hidden="true"> / </span>
        <Link to={`/products?category=${product.category.slug}`} className="hover:underline">
          {product.category.name}
        </Link>
      </nav>

      {/* The `key`s start these parts afresh (first photo, quantity 1, reviews page 1) when
          moving from one product straight to another. */}
      <div className="grid gap-6 md:grid-cols-2 md:gap-10">
        <ProductGallery key={product._id} images={product.images} productName={product.name} />

        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{product.name}</h1>

          <a
            href="#reviews"
            className="mt-2 inline-flex items-center gap-2 text-sm text-slate-600 hover:underline"
          >
            <RatingStars rating={product.avgRating} />
            {product.reviewCount === 0
              ? 'No reviews yet'
              : `${product.avgRating} · ${product.reviewCount} ${product.reviewCount === 1 ? 'review' : 'reviews'}`}
          </a>

          <p className="mt-4 text-3xl font-bold tabular-nums">{formatMoney(product.price)}</p>

          <div className="mt-3">
            <StockStatus stock={product.stock} />
          </div>

          <div className="mt-6">
            <AddToCartPanel key={product._id} product={product} />
          </div>

          <h2 className="mt-8 text-sm font-semibold text-slate-900">Description</h2>
          <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-700">
            {product.description}
          </p>
          <p className="mt-4 text-xs text-slate-500">SKU: {product.sku}</p>
        </div>
      </div>

      <ProductReviews key={product._id} product={product} />
      <RelatedProducts slug={slug} />
    </>
  );
}

function ProductNotFound() {
  return (
    <EmptyState
      icon={PackageX}
      title="Product not found"
      description="It may have been removed, or the link is incorrect."
      action={<ButtonLink to="/products">Browse products</ButtonLink>}
    />
  );
}

function ProductDetailSkeleton() {
  return (
    <div
      className="grid gap-6 md:grid-cols-2 md:gap-10"
      aria-busy="true"
      aria-label="Loading product"
    >
      <Skeleton className="aspect-square w-full" />
      <div>
        <Skeleton className="h-8 w-4/5" />
        <Skeleton className="mt-3 h-4 w-2/5" />
        <Skeleton className="mt-5 h-9 w-1/3" />
        <Skeleton className="mt-6 h-12 w-3/5" />
        <Skeleton className="mt-8 h-28 w-full" />
      </div>
    </div>
  );
}
