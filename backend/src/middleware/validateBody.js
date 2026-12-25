const { HttpError } = require('../errors/HttpError');

function validateBody(schema) {
  return function bodyValidationMiddleware(req, _res, next) {
    req.failureStage = 'validation';
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const error = new HttpError(400, 'INVALID_BODY', result.error.issues[0].message);
      error.stage = 'validation';
      return next(error);
    }

    req.validatedBody = result.data;
    req.failureStage = undefined;
    return next();
  };
}

module.exports = { validateBody };
