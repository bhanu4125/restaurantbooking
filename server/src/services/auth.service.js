import User from '../models/User.js';
import AppError from '../utils/AppError.js';

const PROFILE_FIELDS = ['name', 'phone', 'avatarUrl', 'dietaryPreferences'];

/**
 * Register a new guest account. Role is always forced to `guest` —
 * self-registration can never elevate privileges.
 */
export const registerUser = async ({ name, email, password, phone = '' }) => {
  const normalizedEmail = String(email).trim().toLowerCase();

  const existing = await User.exists({ email: normalizedEmail });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409, {
      code: 'EMAIL_IN_USE',
      errors: [{ field: 'email', message: 'Email is already registered' }],
    });
  }

  return User.create({
    name,
    email: normalizedEmail,
    password,
    phone,
    role: 'guest',
  });
};

/**
 * Verify credentials and return the user document (with password selected so
 * the caller could inspect it; serialization strips it via toJSON).
 */
export const authenticateUser = async ({ email, password }) => {
  const normalizedEmail = String(email).trim().toLowerCase();

  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password.', 401, {
      code: 'INVALID_CREDENTIALS',
    });
  }

  if (!user.isActive) {
    throw new AppError('Your account has been deactivated. Please contact support.', 403, {
      code: 'ACCOUNT_DISABLED',
    });
  }

  return user;
};

/**
 * Update only whitelisted, non-sensitive profile fields.
 */
export const updateUserProfile = async (user, updates = {}) => {
  PROFILE_FIELDS.forEach((field) => {
    if (updates[field] !== undefined) {
      user[field] = updates[field];
    }
  });

  await user.save();
  return user;
};
