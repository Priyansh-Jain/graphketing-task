import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { RatingStars } from '@/components/ui/RatingStars';
import { Skeleton } from '@/components/ui/Skeleton';
import { getErrorMessage } from '@/lib/errors';
import { selectIsAuthenticated, useAuthStore } from '@/stores/authStore';
import { useDeleteReview, useMyReviewStatus } from '../hooks';
import { ReviewForm } from './ReviewForm';

/**
 * The visitor's own part of the reviews section. Depending on who they are it shows:
 * a login hint, why they cannot review yet, the form to write a review,
 * or their existing review with edit and delete buttons.
 */
export function MyReview({ productId }) {
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const location = useLocation();
  const { data: status, isPending, isError } = useMyReviewStatus(productId);

  if (!isAuthenticated) {
    return (
      <Hint>
        <Link
          to="/login"
          state={{ from: location }}
          className="font-medium text-brand-700 hover:underline"
        >
          Log in
        </Link>{' '}
        to review this product after it has been delivered to you.
      </Hint>
    );
  }

  if (isPending) return <Skeleton className="h-24 w-full" />;
  if (isError) return null;

  if (status.review) return <ExistingReview productId={productId} review={status.review} />;

  if (!status.canReview) {
    return <Hint>You can review this product once an order containing it has been delivered.</Hint>;
  }

  return (
    <Card title="Write a review">
      <ReviewForm productId={productId} />
    </Card>
  );
}

function ExistingReview({ productId, review }) {
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const deleteReview = useDeleteReview(productId);

  const handleDelete = () =>
    deleteReview.mutate(review._id, {
      onSuccess: () => toast.success('Review deleted'),
      onError: (error) => toast.error(getErrorMessage(error)),
      onSettled: () => setIsConfirmingDelete(false),
    });

  if (isEditing) {
    return (
      <Card title="Edit your review">
        <ReviewForm productId={productId} review={review} onDone={() => setIsEditing(false)} />
      </Card>
    );
  }

  return (
    <Card title="Your review">
      <RatingStars rating={review.rating} />
      <p className="mt-2 whitespace-pre-line text-sm text-slate-700">{review.comment}</p>

      <div className="mt-4 flex gap-3">
        <Button variant="secondary" size="sm" onClick={() => setIsEditing(true)}>
          Edit
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setIsConfirmingDelete(true)}>
          Delete
        </Button>
      </div>

      <ConfirmDialog
        isOpen={isConfirmingDelete}
        title="Delete your review?"
        description="Your rating and comment will be removed from this product."
        confirmLabel="Delete review"
        isConfirming={deleteReview.isPending}
        onConfirm={handleDelete}
        onCancel={() => setIsConfirmingDelete(false)}
      />
    </Card>
  );
}

function Card({ title, children }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <h3 className="mb-3 text-base font-semibold">{title}</h3>
      {children}
    </div>
  );
}

function Hint({ children }) {
  return (
    <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
      {children}
    </p>
  );
}
