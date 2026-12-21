import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { productKeys } from '@/features/products/hooks';
import { selectIsAuthenticated, useAuthStore } from '@/stores/authStore';
import * as reviewsApi from './api';

const reviewKeys = {
  ofProduct: (productId) => ['reviews', productId],
  list: (productId, page) => ['reviews', productId, 'list', page],
  summary: (productId) => ['reviews', productId, 'summary'],
  mine: (productId) => ['reviews', productId, 'mine'],
};

export function useReviews(productId, page) {
  return useQuery({
    queryKey: reviewKeys.list(productId, page),
    queryFn: () => reviewsApi.listReviews(productId, page),
    placeholderData: keepPreviousData,
  });
}

export function useRatingSummary(productId) {
  return useQuery({
    queryKey: reviewKeys.summary(productId),
    queryFn: () => reviewsApi.getRatingSummary(productId),
  });
}

/** Only asked for signed-in users: a guest can never write a review. */
export function useMyReviewStatus(productId) {
  const isAuthenticated = useAuthStore(selectIsAuthenticated);

  return useQuery({
    queryKey: reviewKeys.mine(productId),
    queryFn: () => reviewsApi.getMyReviewStatus(productId),
    enabled: isAuthenticated,
  });
}

/**
 * Create, edit and delete share one rule: afterwards the product's reviews
 * and its average rating (shown on product cards and pages) are out of date.
 */
function useReviewMutation(productId, mutationFn) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: reviewKeys.ofProduct(productId) }),
        queryClient.invalidateQueries({ queryKey: productKeys.all }),
      ]),
  });
}

export function useCreateReview(productId) {
  return useReviewMutation(productId, (review) => reviewsApi.createReview(productId, review));
}

export function useUpdateReview(productId) {
  return useReviewMutation(productId, ({ reviewId, ...changes }) =>
    reviewsApi.updateReview(reviewId, changes),
  );
}

export function useDeleteReview(productId) {
  return useReviewMutation(productId, reviewsApi.deleteReview);
}
