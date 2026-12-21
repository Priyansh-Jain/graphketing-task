import clsx from 'clsx';
import { Star } from 'lucide-react';

const STARS = [1, 2, 3, 4, 5];

/** Read-only star display, for example `<RatingStars rating={4.3} />`. */
export function RatingStars({ rating, className = 'h-4 w-4' }) {
  const filledStars = Math.round(rating);

  return (
    <span role="img" aria-label={`Rated ${rating} out of 5`} className="inline-flex gap-0.5">
      {STARS.map((star) => (
        <Star
          key={star}
          aria-hidden="true"
          className={clsx(
            className,
            star <= filledStars ? 'fill-amber-400 text-amber-400' : 'fill-slate-200 text-slate-200',
          )}
        />
      ))}
    </span>
  );
}

/**
 * Star picker for the review form. Each star is a radio button,
 * so it works with the keyboard and screen readers.
 */
export function RatingInput({ value, onChange, error }) {
  return (
    <fieldset>
      <legend className="mb-1 block text-sm font-medium text-slate-700">Your rating</legend>
      <div className="flex gap-1">
        {STARS.map((star) => (
          <label
            key={star}
            className="cursor-pointer rounded focus-within:ring-2 focus-within:ring-brand-600"
          >
            <input
              type="radio"
              name="rating"
              value={star}
              checked={value === star}
              onChange={() => onChange(star)}
              className="sr-only"
            />
            <span className="sr-only">
              {star} {star === 1 ? 'star' : 'stars'}
            </span>
            <Star
              aria-hidden="true"
              className={clsx(
                'h-7 w-7',
                star <= value ? 'fill-amber-400 text-amber-400' : 'fill-slate-200 text-slate-200',
              )}
            />
          </label>
        ))}
      </div>
      {error && (
        <p role="alert" className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </fieldset>
  );
}
