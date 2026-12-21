import * as orderService from '../services/order.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const placeOrder = asyncHandler(async (req, res) => {
  const order = await orderService.placeOrder(req.user.id, req.body.shippingAddress);
  sendSuccess(res, { statusCode: 201, message: 'Order placed', data: order });
});

export const listMyOrders = asyncHandler(async (req, res) => {
  const { items, pagination } = await orderService.listOrdersOfUser(req.user.id, req.query);
  sendSuccess(res, { data: items, pagination });
});

export const getOrder = asyncHandler(async (req, res) => {
  const order = await orderService.getOrder(req.params.id, req.user);
  sendSuccess(res, { data: order });
});

export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await orderService.cancelOrder(req.params.id, req.user.id);
  sendSuccess(res, { message: 'Order cancelled', data: order });
});

export const listAllOrders = asyncHandler(async (req, res) => {
  const { items, pagination } = await orderService.listAllOrders(req.query);
  sendSuccess(res, { data: items, pagination });
});

export const advanceOrderStatus = asyncHandler(async (req, res) => {
  const order = await orderService.advanceOrderStatus(req.params.id, req.body.status);
  sendSuccess(res, { message: `Order marked as ${order.status}`, data: order });
});
