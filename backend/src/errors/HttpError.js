class HttpError extends Error {
  constructor(status, code, message, expose = status < 500) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.code = code;
    this.expose = expose;
  }
}

module.exports = { HttpError };
