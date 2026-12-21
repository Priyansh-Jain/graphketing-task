import clsx from 'clsx';
import { useState } from 'react';
import { ProductImage } from './ProductImage';

/** A large product photo with thumbnails underneath to switch between the photos. */
export function ProductGallery({ images, productName }) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  return (
    <div>
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <ProductImage
          src={images[selectedIndex]}
          alt={`${productName}, photo ${selectedIndex + 1} of ${images.length || 1}`}
          size={600}
          priority
        />
      </div>

      {images.length > 1 && (
        <ul className="mt-3 grid grid-cols-4 gap-2 sm:gap-3">
          {images.map((image, index) => (
            <li key={image}>
              <button
                type="button"
                onClick={() => setSelectedIndex(index)}
                aria-label={`Show photo ${index + 1}`}
                aria-current={index === selectedIndex}
                className={clsx(
                  'block w-full rounded-lg border-2 bg-white p-1',
                  index === selectedIndex
                    ? 'border-brand-600'
                    : 'border-slate-200 hover:border-slate-400',
                )}
              >
                <ProductImage src={image} alt="" size={120} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
