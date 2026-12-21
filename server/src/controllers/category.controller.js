import * as categoryService from '../services/category.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listCategories = asyncHandler(async (_req, res) => {
  const categories = await categoryService.listCategories();
  sendSuccess(res, { data: categories });
});
