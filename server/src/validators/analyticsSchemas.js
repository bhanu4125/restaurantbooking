import { z } from 'zod';

export const analyticsQuerySchema = z.object({
  days: z.coerce
    .number({ invalid_type_error: 'Days must be a number' })
    .int('Days must be a whole number')
    .min(1, 'Days must be at least 1')
    .max(90, 'Days cannot exceed 90')
    .default(30),
  topLimit: z.coerce.number().int().min(1).max(20).default(8),
});

export default { analyticsQuerySchema };
