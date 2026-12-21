import * as uploadService from '../services/upload.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const uploadProductImages = asyncHandler(async (req, res) => {
  const urls = await uploadService.uploadProductImages(req.files);
  sendSuccess(res, { statusCode: 201, message: 'Images uploaded', data: { urls } });
});
