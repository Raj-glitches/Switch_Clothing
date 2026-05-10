import multer from 'multer';

// We use memoryStorage because Cloudinary can accept buffers.
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB per file
  },
});

