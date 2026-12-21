import clsx from 'clsx';
import { ImageOff } from 'lucide-react';

/**
 * A square product photo.
 *
 * - `width` and `height` reserve the space before the image arrives, so the
 *   page does not jump (no layout shift).
 * - Images load lazily by default. Pass `priority` for the few that are
 *   visible as soon as the page opens.
 */
export function ProductImage({ src, alt, size = 400, priority = false, className }) {
  const frame = clsx('aspect-square w-full rounded-lg bg-slate-100', className);

  if (!src) {
    return (
      <div role="img" aria-label={alt} className={clsx(frame, 'flex items-center justify-center')}>
        <ImageOff className="h-1/4 w-1/4 text-slate-400" aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      className={clsx(frame, 'object-contain')}
    />
  );
}
