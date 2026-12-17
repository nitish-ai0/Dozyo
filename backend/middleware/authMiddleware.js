const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { check } = require('../lib/http');
const fields =
  '_id phone name email city profilePicture role profession experience rating verified available active createdAt';
async function protect(req, res, next) {
  const token = /^Bearer ([^\s]+)$/i.exec(req.get('Authorization') || '')?.[1];
  let claims;
  if (token)
    try {
      claims = jwt.verify(token, req.app.locals.config.secret, {
        algorithms: ['HS256'],
      });
    } catch {
      /* Invalid or expired session. */
    }
  check(
    claims &&
      typeof claims.id === 'string' &&
      /^[a-f\d]{24}$/i.test(claims.id) &&
      Number.isInteger(claims.exp),
    'Sign in again',
    401,
    'UNAUTHORIZED',
  );
  const user = await User.findById(claims.id)
    .select(fields + ' +sessionVersion')
    .lean();
  check(
    user &&
      user.active !== false &&
      (user.sessionVersion ?? 0) === (claims.version ?? 0),
    'Sign in again',
    401,
    'UNAUTHORIZED',
  );
  req.version = user.sessionVersion ?? 0;
  delete user.sessionVersion;
  req.user = user;
  next();
}
const authorize =
  (...roles) =>
  (req, res, next) => {
    check(roles.includes(req.user.role), 'Permission denied', 403, 'FORBIDDEN');
    next();
  };
module.exports = { protect, authorize, fields };
