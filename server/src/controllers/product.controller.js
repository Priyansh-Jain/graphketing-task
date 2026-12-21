import * as productService from '../services/product.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listProducts = asyncHandler(async (req, res) => {
  const { items, pagination } = await productService.listProducts(req.query);
  sendSuccess(res, { data: items, pagination });
});

export const getProduct = asyncHandler(async (req, res) => {
  const product = await productService.getProductBySlug(req.params.slug);
  sendSuccess(res, { data: product });
});

export const listRelatedProducts = asyncHandler(async (req, res) => {
  const products = await productService.listRelatedProducts(req.params.slug);
  sendSuccess(res, { data: products });
});

export const createProduct = asyncHandler(async (req, res) => {
  const product = await productService.createProduct(req.body);
  sendSuccess(res, { statusCode: 201, message: 'Product created', data: product });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await productService.updateProduct(req.params.id, req.body);
  sendSuccess(res, { message: 'Product updated', data: product });
});

export const updateStock = asyncHandler(async (req, res) => {
  const product = await productService.updateProduct(req.params.id, { stock: req.body.stock });
  sendSuccess(res, { message: 'Stock updated', data: product });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  await productService.softDeleteProduct(req.params.id);
  sendSuccess(res, { message: 'Product deleted' });
});
