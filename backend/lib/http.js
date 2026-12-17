class HttpError extends Error {
  constructor(status, message, code = 'VALIDATION_ERROR') {
    super(message);
    this.status = status;
    this.code = code;
  }
}
function check(
  condition,
  message = 'Invalid request',
  status = 400,
  code = 'VALIDATION_ERROR',
) {
  if (!condition) throw new HttpError(status, message, code);
}
function text(value, max = 100, min = 1) {
  check(
    typeof value === 'string' &&
      value.trim().length >= min &&
      value.trim().length <= max,
    'Invalid text field',
  );
  return value.trim();
}
function id(value) {
  check(
    typeof value === 'string' && /^[0-9a-f]{24}$/i.test(value),
    'Invalid ID',
  );
  return value.toLowerCase();
}
function page(query, defaultLimit = 0) {
  const number = (v, max) => {
    check(
      typeof v === 'string' && /^[1-9]\d*$/.test(v) && Number(v) <= max,
      'Invalid pagination',
    );
    return Number(v);
  };
  const limit =
    query.limit !== undefined
      ? number(query.limit, 100)
      : query.page !== undefined
        ? 20
        : defaultLimit;
  return {
    limit,
    skip:
      query.page !== undefined ? (number(query.page, 10000) - 1) * limit : 0,
  };
}
function handleError(err, req, res, next) {
  if (res.headersSent) return next(err);
  let issue = err;
  if (!(err instanceof HttpError)) {
    if (err.code === 11000)
      issue = new HttpError(
        409,
        'Record or appointment already exists',
        'CONFLICT',
      );
    else if (err.status === 415)
      issue = new HttpError(
        415,
        'Unsupported content encoding',
        'UNSUPPORTED_MEDIA',
      );
    else if (err.type === 'entity.too.large')
      issue = new HttpError(413, 'Request too large', 'BODY_LIMIT');
    else if (err.type === 'entity.parse.failed' || err instanceof URIError)
      issue = new HttpError(400, 'Malformed request');
    else if (err.name === 'ValidationError' || err.name === 'CastError')
      issue = new HttpError(422, 'Invalid field value');
    else if (
      /Mongo(Network|ServerSelection|Timeout)|MongooseServerSelection/.test(
        err.name,
      )
    )
      issue = new HttpError(503, 'Temporarily unavailable', 'UNAVAILABLE');
    else issue = new HttpError(500, 'Internal server error', 'INTERNAL_ERROR');
  }
  res.status(issue.status).json({
    success: false,
    message: issue.message,
    code: issue.code,
    errors: [],
  });
}
module.exports = { HttpError, check, text, id, page, handleError };
