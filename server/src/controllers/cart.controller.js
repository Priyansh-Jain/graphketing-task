import * as cartService from '../services/cart.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getCart = asyncHandler(async (req, res) => {
  const cart = await cartService.getCart(req.user.id);
  sendSuccess(res, { data: cart });
});

export const quoteCart = asyncHandler(async (req, res) => {
  const cart = await cartService.quoteCart(req.body.items);
  sendSuccess(res, { data: cart });
});

export const addItem = asyncHandler(async (req, res) => {
  const cart = await cartService.addItem(req.user.id, req.body);
  sendSuccess(res, { message: 'Added to cart', data: cart });
});

export const setItemQuantity = asyncHandler(async (req, res) => {
  const cart = await cartService.setItemQuantity(
    req.user.id,
    req.params.productId,
    req.body.quantity,
  );
  sendSuccess(res, { data: cart });
});

export const removeItem = asyncHandler(async (req, res) => {
  const cart = await cartService.removeItem(req.user.id, req.params.productId);
  sendSuccess(res, { message: 'Removed from cart', data: cart });
});

export const mergeGuestCart = asyncHandler(async (req, res) => {
  const cart = await cartService.mergeGuestCart(req.user.id, req.body.items);
  sendSuccess(res, { data: cart });
});
