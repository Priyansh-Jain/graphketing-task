import { MessageSquare } from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Pagination } from '@/components/ui/Pagination';
import { RatingStars } from '@/components/ui/RatingStars';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatDate } from '@/lib/format';
import { useReviews } from '../hooks';

/** The reviews of one product, newest first, with its own paging. */
export function ReviewList({ productId }) {
  const [page, setPage] = useState(1);
  const { data, isPending, isError, error, refetch } = useReviews(productId, page);

  if (isPending) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (isError) {
    return <ErrorState error={error} onRetry={refetch} title="We could not load the reviews" />;
  }

  const { items: reviews, pagination } = data;

  if (reviews.length === 0) {
    return (
      <EmptyState
        icon={MessageSquare}
        title="No reviews yet"
        description="Reviews from customers who bought this product will appear here."
      />
    );
  }

  return (
    <>
      <ul className="space-y-3">
        {reviews.map((review) => (
          <li key={review._id} className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {/* The account of a reviewer may have been removed since. */}
              <p className="text-sm font-semibold">{review.user?.name ?? 'Former customer'}</p>
              <time dateTime={review.createdAt} className="text-xs text-slate-500">
                {formatDate(review.createdAt)}
              </time>
            </div>
            <div className="mt-1">
              <RatingStars rating={review.rating} />
            </div>
            <p className="mt-2 whitespace-pre-line text-sm text-slate-700">{review.comment}</p>
          </li>
        ))}
      </ul>

      <Pagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        onPageChange={setPage}
      />
    </>
  );
}
