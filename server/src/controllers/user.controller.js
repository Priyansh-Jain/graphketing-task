import * as userService from '../services/user.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getMe = asyncHandler(async (req, res) => {
  sendSuccess(res, { data: req.user });
});

export const updateMe = asyncHandler(async (req, res) => {
  const user = await userService.updateProfile(req.user.id, req.body);
  sendSuccess(res, { message: 'Profile updated', data: user });
});

export const listUsers = asyncHandler(async (req, res) => {
  const { items, pagination } = await userService.listUsers(req.query);
  sendSuccess(res, { data: items, pagination });
});

export const setUserStatus = asyncHandler(async (req, res) => {
  const user = await userService.setUserActive(req.params.id, req.body.isActive, req.user.id);
  sendSuccess(res, {
    message: user.isActive ? 'Account activated' : 'Account deactivated',
    data: user,
  });
});
