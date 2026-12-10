const multer = require('multer');
const path = require('path');

const allowedMimeTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, callback) => {
    const extension = path.extname(file.originalname || '').toLowerCase();
    const allowedExtensions = new Set(['.jpg', '.jpeg', '.png', '.webp', '.pdf']);
    if (!allowedMimeTypes.has(file.mimetype) || !allowedExtensions.has(extension)) {
      const error = new Error('Only JPG, PNG, WEBP images and PDF files are allowed.');
      error.statusCode = 400;
      return callback(error);
    }
    callback(null, true);
  }
});

module.exports = upload;
