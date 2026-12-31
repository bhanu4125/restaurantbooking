import { z } from 'zod';

const emailSchema = z
  .string({ required_error: 'Email is required', invalid_type_error: 'Email must be text' })
  .trim()
  .toLowerCase()
  .email('Please provide a valid email address');

const passwordSchema = z
  .string({ required_error: 'Password is required', invalid_type_error: 'Password must be text' })
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password cannot exceed 72 characters')
  .regex(/[A-Za-z]/, 'Password must include at least one letter')
  .regex(/[0-9]/, 'Password must include at least one number');

const nameSchema = z
  .string({ required_error: 'Name is required', invalid_type_error: 'Name must be text' })
  .trim()
  .min(2, 'Name must be at least 2 characters')
  .max(80, 'Name cannot exceed 80 characters');

const phoneSchema = z
  .string()
  .trim()
  .max(30, 'Phone number cannot exceed 30 characters');

export const registerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
  phone: phoneSchema.optional().default(''),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string({ required_error: 'Password is required', invalid_type_error: 'Password must be text' })
    .min(1, 'Password is required')
    .max(72, 'Password cannot exceed 72 characters'),
});

// Deliberately excludes email, password, role and isActive — those are
// never mass-assignable through the profile endpoint.
export const updateProfileSchema = z
  .object({
    name: nameSchema.optional(),
    phone: phoneSchema.optional(),
    avatarUrl: z
      .union([
        z.literal(''),
        z.string().trim().url('Avatar URL must be a valid URL'),
      ])
      .optional(),
    dietaryPreferences: z
      .array(z.string().trim().min(1, 'Dietary preference cannot be empty').max(40))
      .max(20, 'You can save up to 20 dietary preferences')
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update',
  });
