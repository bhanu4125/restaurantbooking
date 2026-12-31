import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const AUTH_COOKIE_NAME = 'ambra_token';

const JWT_ISSUER = 'ambra-api';
const JWT_AUDIENCE = 'ambra-client';

/**
 * Sign a short-lived access token for a user document or plain user object.
 */
export const signAccessToken = (user) => {
  const id = user?.id || user?._id?.toString?.() || user?._id;

  if (!id) {
    throw new Error('A user id is required to sign an access token');
  }

  return jwt.sign(
    {
      sub: String(id),
      role: user.role,
      email: user.email,
    },
    env.jwtSecret,
    {
      expiresIn: env.jwtExpiresIn,
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    },
  );
};

/**
 * Verify signature, expiry, issuer and audience. Throws jsonwebtoken errors.
 */
export const verifyAccessToken = (token) => jwt.verify(token, env.jwtSecret, {
  issuer: JWT_ISSUER,
  audience: JWT_AUDIENCE,
});

export const authCookieOptions = () => ({
  httpOnly: true,
  secure: env.isProd,
  sameSite: env.isProd ? 'none' : 'lax',
  path: '/',
  maxAge: env.cookieExpiresDays * 24 * 60 * 60 * 1000,
});

export const setAuthCookie = (res, token) => {
  res.cookie(AUTH_COOKIE_NAME, token, authCookieOptions());
};

export const clearAuthCookie = (res) => {
  const { maxAge: _maxAge, ...options } = authCookieOptions();
  res.clearCookie(AUTH_COOKIE_NAME, options);
};

/**
 * Extract a bearer token from the Authorization header first, then fall back
 * to the HTTP-only auth cookie. Supports both API clients and the browser app.
 */
export const extractToken = (req) => {
  const authorization = req.headers?.authorization;

  if (typeof authorization === 'string') {
    const [scheme, token] = authorization.trim().split(/\s+/);
    if (scheme?.toLowerCase() === 'bearer' && token) {
      return token;
    }
  }

  return req.cookies?.[AUTH_COOKIE_NAME] || null;
};
