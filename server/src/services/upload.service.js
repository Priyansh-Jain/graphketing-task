import { cloudinary } from '../config/cloudinary.js';
import { logger } from '../config/logger.js';
import { ApiError } from '../utils/ApiError.js';

const UPLOAD_OPTIONS = {
  folder: 'mini-store/products',
  resource_type: 'image',
  // Cap the stored size; Cloudinary picks the best format and quality per browser.
  transformation: [
    { width: 1200, height: 1200, crop: 'limit', quality: 'auto', fetch_format: 'auto' },
  ],
};

/**
 * Uploads image files (held in memory by multer) to Cloudinary.
 * @param {{ buffer: Buffer }[]} files
 * @returns {Promise<string[]>} HTTPS URLs of the stored images
 */
export async function uploadProductImages(files) {
  try {
    const results = await Promise.all(files.map((file) => uploadBuffer(file.buffer)));
    return results.map((result) => result.secure_url);
  } catch (error) {
    logger.error({ err: error }, 'Cloudinary upload failed');
    throw new ApiError(502, 'Image upload failed. Please try again.');
  }
}

function uploadBuffer(buffer) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(UPLOAD_OPTIONS, (error, result) =>
      error ? reject(error) : resolve(result),
    );
    stream.end(buffer);
  });
}
