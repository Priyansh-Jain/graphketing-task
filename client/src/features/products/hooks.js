import { keepPreviousData, useQuery } from '@tanstack/react-query';
import * as productsApi from './api';

/** Cache keys of this feature. Invalidating `productKeys.all` refreshes every product query. */
export const productKeys = {
  all: ['products'],
  list: (params) => ['products', 'list', params],
  detail: (slug) => ['products', 'detail', slug],
  related: (slug) => ['products', 'related', slug],
};

/** A page of products: `{ items, pagination }`. */
export function useProducts(params) {
  return useQuery({
    queryKey: productKeys.list(params),
    queryFn: () => productsApi.listProducts(params),
    // Keep showing the current page while the next one loads, instead of flashing skeletons.
    placeholderData: keepPreviousData,
  });
}

export function useProduct(slug) {
  return useQuery({
    queryKey: productKeys.detail(slug),
    queryFn: () => productsApi.getProduct(slug),
  });
}

export function useRelatedProducts(slug) {
  return useQuery({
    queryKey: productKeys.related(slug),
    queryFn: () => productsApi.listRelatedProducts(slug),
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: productsApi.listCategories,
    staleTime: 10 * 60 * 1000, // categories almost never change
  });
}
