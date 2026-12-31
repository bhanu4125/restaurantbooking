import { z } from 'zod';
import { EVENT_INQUIRY_STATUSES, EVENT_TYPES } from '../models/EventInquiry.js';

export const eventQuerySchema = z.object({
  status: z
    .enum(EVENT_INQUIRY_STATUSES, {
      errorMap: () => ({ message: `Status must be one of: ${EVENT_INQUIRY_STATUSES.join(', ')}` }),
    })
    .optional(),
  eventType: z
    .enum(EVENT_TYPES, {
      errorMap: () => ({ message: `Event type must be one of: ${EVENT_TYPES.join(', ')}` }),
    })
    .optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const updateEventStatusSchema = z.object({
  status: z.enum(EVENT_INQUIRY_STATUSES, {
    errorMap: () => ({ message: `Status must be one of: ${EVENT_INQUIRY_STATUSES.join(', ')}` }),
  }),
});

export const newsletterSubscribeSchema = z.object({
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .toLowerCase()
    .email('Please provide a valid email address'),
  source: z.string().trim().max(60).optional().default('landing-page'),
});

export default { eventQuerySchema, updateEventStatusSchema, newsletterSubscribeSchema };
