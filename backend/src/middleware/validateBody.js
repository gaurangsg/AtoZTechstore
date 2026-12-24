const { HttpError } = require('../errors/HttpError');

function validateBody(schema) {
  return function bodyValidationMiddleware(req, _res, next) {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return next(new HttpError(400, 'INVALID_BODY', result.error.issues[0].message));
    }

    req.validatedBody = result.data;
    return next();
  };
}

module.exports = { validateBody };
