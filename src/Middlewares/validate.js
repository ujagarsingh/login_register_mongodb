const validate = (schemas = {}) => {
  return (req, res, next) => {
    const validationErrors = [];

    const options = {
      abortEarly: false,
      stripUnknown: true,
      allowUnknown: true
    };

    // BODY
    if (schemas.body) {
      const { error, value } = schemas.body.validate(req.body, options);
      if (error) validationErrors.push(...error.details);
      else req.body = value;
    }

    // PARAMS
    if (schemas.params) {
      const { error, value } = schemas.params.validate(req.params, options);
      if (error) validationErrors.push(...error.details);
      else req.params = value;
    }

    // QUERY
    if (schemas.query) {
      const { error, value } = schemas.query.validate(req.query, options);
      if (error) validationErrors.push(...error.details);
      else req.query = value;
    }

    // HEADERS (optional)
    if (schemas.headers) {
      const { error, value } = schemas.headers.validate(req.headers, options);
      if (error) validationErrors.push(...error.details);
      else req.headers = value;
    }

    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationErrors.map(err => ({
          field: err.path.join('.'),
          message: err.message
        }))
      });
    }

    next();
  };
};

module.exports = { validate };
