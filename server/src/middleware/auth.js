import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import { extractToken, verifyAccessToken } from '../utils/jwt.js';

/**
 * Require a valid JWT (Authorization: Bearer … or HTTP-only cookie) and attach
 * the fresh user document to `req.user`. Role is always read from the database,
 * never trusted from the token payload alone.
 */
export const protect = async (req, _res, next) => {
  const token = extractToken(req);

  if (!token) {
    return next(new AppError('You are not signed in. Please sign in to continue.', 401, { code: 'AUTH_REQUIRED' }));
  }

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch (error) {
    if (error?.name === 'TokenExpiredError') {
      return next(new AppError('Your session has expired. Please sign in again.', 401, { code: 'TOKEN_EXPIRED' }));
    }
    return next(new AppError('Invalid authentication token. Please sign in again.', 401, { code: 'INVALID_TOKEN' }));
  }

  const user = await User.findById(payload.sub);

  if (!user) {
    return next(new AppError('The account linked to this session no longer exists.', 401, { code: 'USER_NOT_FOUND' }));
  }

  if (!user.isActive) {
    return next(new AppError('Your account has been deactivated. Please contact support.', 403, { code: 'ACCOUNT_DISABLED' }));
  }

  req.user = user;
  req.auth = { token, payload };

  return next();
};

/**
 * Attaches `req.user` when a valid session is present, but never rejects the
 * request. Used on public endpoints that behave slightly differently for
 * signed-in guests (for example, linking a new reservation to their account).
 */
export const optionalAuth = async (req, _res, next) => {
  const token = extractToken(req);

  if (!token) {
    return next();
  }

  try {
    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.sub);
    if (user && user.isActive) {
      req.user = user;
      req.auth = { token, payload };
    }
  } catch {
    // Ignore invalid / expired tokens on optional-auth routes.
  }

  return next();
};

/**
 * Role-based access control. Must run after `protect`.
 * Usage: router.delete('/:id', protect, restrictTo('admin'), handler)
 */
export const restrictTo = (...roles) => (req, _res, next) => {
  if (!req.user) {
    return next(new AppError('You are not signed in. Please sign in to continue.', 401, { code: 'AUTH_REQUIRED' }));
  }

  if (!roles.includes(req.user.role)) {
    return next(new AppError('You do not have permission to perform this action.', 403, { code: 'FORBIDDEN' }));
  }

  return next();
};
