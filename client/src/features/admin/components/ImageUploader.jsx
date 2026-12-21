import { ImagePlus, X } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Spinner } from '@/components/ui/Spinner';
import { MAX_PRODUCT_IMAGES } from '@/lib/constants';
import { getErrorMessage } from '@/lib/errors';
import { useUploadImages } from '../hooks';

const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024; // the API rejects larger files
const ACCEPTED_TYPES = 'image/jpeg,image/png,image/webp';

/**
 * Picks product photos (up to 4), uploads them and shows previews.
 *
 * `value` is the list of uploaded image URLs and `onChange` receives the new
 * list, so it plugs into React Hook Form through a <Controller>.
 */
export function ImageUploader({ value, onChange, error }) {
  const uploadImages = useUploadImages();
  /** Local previews of the files that are being uploaded right now. */
  const [uploadingPreviews, setUploadingPreviews] = useState([]);

  const freeSlots = MAX_PRODUCT_IMAGES - value.length - uploadingPreviews.length;

  const handleFilesPicked = (event) => {
    const files = Array.from(event.target.files);
    event.target.value = ''; // so picking the same file again still fires "change"

    if (files.length > freeSlots) {
      toast.error(`A product can have at most ${MAX_PRODUCT_IMAGES} images`);
      return;
    }
    if (files.some((file) => file.size > MAX_FILE_SIZE_BYTES)) {
      toast.error('Each image must be 2 MB or smaller');
      return;
    }

    // Show the photos immediately, straight from the device, while they upload.
    const previews = files.map((file) => URL.createObjectURL(file));
    setUploadingPreviews(previews);

    uploadImages.mutate(files, {
      onSuccess: ({ urls }) => onChange([...value, ...urls]),
      onError: (uploadError) => toast.error(getErrorMessage(uploadError)),
      onSettled: () => {
        previews.forEach((preview) => URL.revokeObjectURL(preview));
        setUploadingPreviews([]);
      },
    });
  };

  const removeImage = (url) => onChange(value.filter((image) => image !== url));

  return (
    <fieldset>
      <legend className="mb-1 block text-sm font-medium text-slate-700">
        Images ({value.length} of {MAX_PRODUCT_IMAGES})
      </legend>

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {value.map((url, index) => (
          <li key={url} className="relative">
            <Thumbnail src={url} alt={`Product image ${index + 1}`} />
            <button
              type="button"
              onClick={() => removeImage(url)}
              aria-label={`Remove image ${index + 1}`}
              className="absolute right-1.5 top-1.5 rounded-full bg-white p-1 text-slate-700 shadow hover:bg-red-50 hover:text-red-700"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </li>
        ))}

        {uploadingPreviews.map((preview) => (
          <li key={preview} className="relative">
            <Thumbnail src={preview} alt="" className="opacity-50" />
            <span className="absolute inset-0 flex items-center justify-center">
              <Spinner className="h-6 w-6 text-brand-600" label="Uploading image" />
            </span>
          </li>
        ))}

        {freeSlots > 0 && (
          <li>
            <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-slate-300 bg-white text-sm text-slate-600 focus-within:ring-2 focus-within:ring-brand-600 hover:border-brand-600 hover:text-brand-700">
              <ImagePlus className="h-6 w-6" aria-hidden="true" />
              Add images
              <input
                type="file"
                accept={ACCEPTED_TYPES}
                multiple
                onChange={handleFilesPicked}
                className="sr-only"
              />
            </label>
          </li>
        )}
      </ul>

      <p className="mt-1 text-sm text-slate-600">JPEG, PNG or WebP, up to 2 MB each.</p>
      {error && (
        <p role="alert" className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </fieldset>
  );
}

function Thumbnail({ src, alt, className = '' }) {
  return (
    <img
      src={src}
      alt={alt}
      width={160}
      height={160}
      className={`aspect-square w-full rounded-lg border border-slate-200 bg-slate-100 object-contain ${className}`}
    />
  );
}
