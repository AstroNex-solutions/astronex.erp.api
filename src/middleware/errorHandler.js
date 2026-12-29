function errorHandler(err, req, res, next) {
  console.error('[API Error]', err);
  if (res.headersSent) return next(err);

  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      message: 'A record with this value already exists.',
      fields: err.errors?.map((e) => e.path) || [],
    });
  }

  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({
      message: err.errors?.map((e) => e.message).join(', ') || 'Validation error',
    });
  }

  const status = err.statusCode || 500;
  res.status(status).json({
    message: err.message || 'Internal server error',
  });
}

module.exports = errorHandler;
