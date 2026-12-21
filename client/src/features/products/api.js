import { api, unwrap, unwrapPage } from '@/lib/apiClient';

/** @param {object} params See `toApiParams` in ./filters.js */
export const listProducts = (params) => api.get('/products', { params }).then(unwrapPage);
export const getProduct = (slug) => api.get(`/products/${slug}`).then(unwrap);
export const listRelatedProducts = (slug) => api.get(`/products/${slug}/related`).then(unwrap);
export const listCategories = () => api.get('/categories').then(unwrap);
