import { Category } from '../models/Category.js';

export function listCategories() {
  return Category.find().sort({ name: 1 }).lean();
}
