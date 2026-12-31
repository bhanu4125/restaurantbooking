import {
  authenticateUser,
  registerUser,
  updateUserProfile,
} from '../services/auth.service.js';
import { clearAuthCookie, setAuthCookie, signAccessToken } from '../utils/jwt.js';

const sendAuthResponse = (res, statusCode, user) => {
  const token = signAccessToken(user);

  // HTTP-only cookie for browsers; token in the body for API clients.
  setAuthCookie(res, token);

  return res.status(statusCode).json({
    status: 'success',
    token,
    data: { user },
  });
};

// POST /api/auth/register
export const register = async (req, res) => {
  const user = await registerUser(req.body);
  return sendAuthResponse(res, 201, user);
};

// POST /api/auth/login
export const login = async (req, res) => {
  const user = await authenticateUser(req.body);
  return sendAuthResponse(res, 200, user);
};

// POST /api/auth/logout
export const logout = (_req, res) => {
  clearAuthCookie(res);
  return res.status(200).json({
    status: 'success',
    message: 'Logged out successfully.',
  });
};

// GET /api/auth/me
export const getMe = (req, res) => res.status(200).json({
  status: 'success',
  data: { user: req.user },
});

// PATCH /api/auth/me
export const updateProfile = async (req, res) => {
  const user = await updateUserProfile(req.user, req.body);

  return res.status(200).json({
    status: 'success',
    data: { user },
  });
};
