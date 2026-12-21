import multer from 'multer';
import { MAX_IMAGE_SIZE_BYTES, MAX_PRODUCT_IMAGES } from '../config/constants.js';
import { ApiError } from '../utils/ApiError.js';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const UPLOAD_ERROR_MESSAGES = {
  LIMIT_FILE_SIZE: `Each image must be ${MAX_IMAGE_SIZE_BYTES / 1024 / 1024} MB or smaller`,
  LIMIT_FILE_COUNT: `You can upload at most ${MAX_PRODUCT_IMAGES} images`,
  LIMIT_UNEXPECTED_FILE: `Send up to ${MAX_PRODUCT_IMAGES} files in the "images" field`,
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_SIZE_BYTES, files: MAX_PRODUCT_IMAGES },
  fileFilter(_req, file, callback) {
    if (ALLOWED_MIME_TYPES.includes(file.mimetype)) return callback(null, true);
    callback(ApiError.badRequest('Only JPEG, PNG and WebP images are allowed'));
  },
}).array('images', MAX_PRODUCT_IMAGES);

/**
 * Parses a `multipart/form-data` request with up to 4 images in the `images`
 * field into `req.files`, enforcing file type, size and count.
 */
export function parseImageUpload(req, res, next) {
  upload(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      return next(ApiError.badRequest(UPLOAD_ERROR_MESSAGES[error.code] ?? error.message));
    }
    if (error) return next(error);
    if (!req.files?.length) return next(ApiError.badRequest('Attach at least one image'));
    next();
  });
}
