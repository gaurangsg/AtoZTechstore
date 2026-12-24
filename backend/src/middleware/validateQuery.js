const { HttpError } = require('../errors/HttpError');

function validateQuery(schema) {
  return function queryValidationMiddleware(req, _res, next) {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      return next(new HttpError(400, 'INVALID_QUERY', result.error.issues[0].message));
    }

    req.validatedQuery = result.data;
    return next();
  };
}

module.exports = { validateQuery };
