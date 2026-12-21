import { RatingStars } from '@/components/ui/RatingStars';
import { Skeleton } from '@/components/ui/Skeleton';
import { useRatingSummary } from '../hooks';

const STARS_HIGH_TO_LOW = [5, 4, 3, 2, 1];

/** The average rating plus a bar per star value showing how the reviews are spread. */
export function RatingSummary({ productId }) {
  const { data: summary, isPending, isError } = useRatingSummary(productId);

  if (isPending) return <Skeleton className="h-40 w-full" />;
  if (isError) return null; // the review list below shows the error and the retry button

  const { avgRating, reviewCount, distribution } = summary;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center gap-3">
        <p className="text-4xl font-bold tabular-nums">{avgRating.toFixed(1)}</p>
        <div>
          <RatingStars rating={avgRating} className="h-5 w-5" />
          <p className="text-sm text-slate-600">
            {reviewCount} {reviewCount === 1 ? 'review' : 'reviews'}
          </p>
        </div>
      </div>

      <ul className="mt-4 space-y-1.5">
        {STARS_HIGH_TO_LOW.map((stars) => {
          const count = distribution[stars];
          const share = reviewCount === 0 ? 0 : Math.round((count / reviewCount) * 100);

          return (
            <li key={stars} className="flex items-center gap-2 text-sm text-slate-700">
              <span className="w-12 shrink-0">{stars} star</span>
              <span
                className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200"
                aria-hidden="true"
              >
                <span
                  className="block h-full rounded-full bg-amber-400"
                  style={{ width: `${share}%` }}
                />
              </span>
              <span className="w-8 shrink-0 text-right tabular-nums">{count}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
