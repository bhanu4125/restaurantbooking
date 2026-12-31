import { z } from 'zod';

const objectIdSchema = z
  .string({ required_error: 'Reservation id is required' })
  .regex(/^[0-9a-fA-F]{24}$/, 'Must be a valid reservation id');

const booleanish = z
  .enum(['true', 'false'])
  .transform((value) => value === 'true');

export const createReviewSchema = z.object({
  reservationId: objectIdSchema,
  rating: z.coerce
    .number({ invalid_type_error: 'Rating must be a number' })
    .int('Rating must be a whole number')
    .min(1, 'Rating must be at least 1')
    .max(5, 'Rating cannot exceed 5'),
  quote: z
    .string({ required_error: 'Review text is required' })
    .trim()
    .min(10, 'Review text must be at least 10 characters')
    .max(1000, 'Review text cannot exceed 1000 characters'),
});

export const reviewQuerySchema = z.object({
  featured: booleanish.optional(),
  verified: booleanish.optional(),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
});

export const updateReviewSchema = z
  .object({
    isFeatured: z.boolean().optional(),
  })
  .refine((data) => data.isFeatured !== undefined, {
    message: 'Provide isFeatured to update',
  });

export default { createReviewSchema, reviewQuerySchema, updateReviewSchema };
