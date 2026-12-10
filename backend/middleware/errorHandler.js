const logger = require('../config/logger');

const notFound = (req, res) => res.status(404).json({
  success: false,
  message: 'The requested API endpoint was not found.'
});

const errorHandler = (err, req, res, next) => {
  logger.error('Request failed', {
    method: req.method,
    path: req.originalUrl,
    message: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
  if (res.headersSent) return next(err);
  const status = err.statusCode || (err.name === 'ValidationError' || err.name === 'MulterError' || err instanceof SyntaxError ? 400 : 500);
  return res.status(status).json({
    success: false,
    message: status >= 500 ? 'Something went wrong. Please try again later.' : (err.code === 'LIMIT_FILE_SIZE' ? 'File size must be 5 MB or less.' : err.message)
  });
};

module.exports = { notFound, errorHandler };
