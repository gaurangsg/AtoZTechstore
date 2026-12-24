const { HttpError } = require('../errors/HttpError');

function validateParams(schema) {
  return function paramsValidationMiddleware(req, _res, next) {
    const result = schema.safeParse(req.params);
    if (!result.success) {
      return next(new HttpError(400, 'INVALID_PATH_PARAMETER', result.error.issues[0].message));
    }

    req.validatedParams = result.data;
    return next();
  };
}

module.exports = { validateParams };
