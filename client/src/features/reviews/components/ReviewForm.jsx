import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { FormError } from '@/components/ui/FormError';
import { RatingInput } from '@/components/ui/RatingStars';
import { Textarea } from '@/components/ui/Textarea';
import { applyServerErrors } from '@/lib/errors';
import { useCreateReview, useUpdateReview } from '../hooks';

const reviewSchema = z.object({
  rating: z.number().int().min(1, 'Choose a rating').max(5), // 0 means "not chosen yet"
  comment: z
    .string()
    .trim()
    .min(3, 'Comment must be at least 3 characters')
    .max(1000, 'Comment must be at most 1000 characters'),
});

/**
 * Writes a new review, or edits `review` when one is passed.
 * @param {{ productId: string, review?: object, onDone?: () => void }} props
 */
export function ReviewForm({ productId, review, onDone }) {
  const isEditing = Boolean(review);
  const createReview = useCreateReview(productId);
  const updateReview = useUpdateReview(productId);
  const { mutate, isPending } = isEditing ? updateReview : createReview;

  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(reviewSchema),
    defaultValues: { rating: review?.rating ?? 0, comment: review?.comment ?? '' },
  });

  const onSubmit = (values) =>
    mutate(isEditing ? { reviewId: review._id, ...values } : values, {
      onSuccess: () => {
        toast.success(isEditing ? 'Review updated' : 'Thanks for your review!');
        onDone?.();
      },
      onError: (error) => applyServerErrors(error, setError),
    });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <FormError message={errors.root?.server?.message} />

      <Controller
        control={control}
        name="rating"
        render={({ field }) => (
          <RatingInput
            value={field.value}
            onChange={field.onChange}
            error={errors.rating?.message}
          />
        )}
      />

      <Textarea
        label="Your review"
        placeholder="What did you like or dislike?"
        error={errors.comment?.message}
        {...register('comment')}
      />

      <div className="flex gap-3">
        <Button type="submit" isLoading={isPending}>
          {isEditing ? 'Save review' : 'Post review'}
        </Button>
        {isEditing && (
          <Button variant="secondary" onClick={onDone}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
