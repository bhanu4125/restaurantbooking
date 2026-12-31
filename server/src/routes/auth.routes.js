import { Router } from 'express';
import {
  getMe,
  login,
  logout,
  register,
  updateProfile,
} from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.js';
import { authLimiter } from '../middleware/security.js';
import { validate } from '../middleware/validate.js';
import { loginSchema, registerSchema, updateProfileSchema } from '../validators/authSchemas.js';

const router = Router();

// Credential endpoints are strictly rate-limited per IP.
router.post('/register', authLimiter, validate(registerSchema), register);
router.post('/login', authLimiter, validate(loginSchema), login);

router.post('/logout', logout);

// Authenticated profile endpoints (Bearer token or HTTP-only cookie).
router.get('/me', protect, getMe);
router.patch('/me', protect, validate(updateProfileSchema), updateProfile);

export default router;
