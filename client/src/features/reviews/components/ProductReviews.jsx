import { MyReview } from './MyReview';
import { RatingSummary } from './RatingSummary';
import { ReviewList } from './ReviewList';

/** The whole "Customer reviews" section of a product page. */
export function ProductReviews({ product }) {
  return (
    <section id="reviews" aria-labelledby="reviews-heading" className="mt-12 scroll-mt-20">
      <h2 id="reviews-heading" className="mb-4 text-xl font-bold tracking-tight">
        Customer reviews
      </h2>

      <div className="grid gap-6 lg:grid-cols-[20rem_1fr] lg:items-start">
        <div className="space-y-4">
          <RatingSummary productId={product._id} />
          <MyReview productId={product._id} />
        </div>
        <ReviewList productId={product._id} />
      </div>
    </section>
  );
}
