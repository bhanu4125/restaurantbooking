import { z } from 'zod';
import { TIME_SLOTS } from '../models/Reservation.js';
import { TABLE_ZONES } from '../models/Table.js';
import { WAITLIST_STATUSES } from '../models/Waitlist.js';

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, 'Must be a valid identifier');

const isoDateSchema = z
  .string()
  .trim()
  .refine((value) => /^\d{4}-\d{2}-\d{2}/.test(value) && !Number.isNaN(Date.parse(value)), {
    message: 'Date must be a valid date (YYYY-MM-DD)',
  });

const timeSlotSchema = z.enum(TIME_SLOTS, {
  errorMap: () => ({ message: `Time slot must be one of: ${TIME_SLOTS.join(', ')}` }),
});

const zoneSchema = z.enum(TABLE_ZONES, {
  errorMap: () => ({ message: `Zone must be one of: ${TABLE_ZONES.join(', ')}` }),
});

const booleanish = z
  .enum(['true', 'false'])
  .transform((value) => value === 'true');

export const waitlistPositionQuerySchema = z
  .object({
    entryId: objectIdSchema.optional(),
    email: z.string().trim().toLowerCase().email('Please provide a valid email address').optional(),
    date: isoDateSchema.optional(),
    timeSlot: timeSlotSchema.optional(),
    zone: zoneSchema.optional(),
  })
  .refine((data) => data.entryId || data.email, {
    message: 'Provide an email address or a waitlist entry id',
  });

export const waitlistQuerySchema = z.object({
  date: isoDateSchema.optional(),
  status: z
    .enum(WAITLIST_STATUSES, {
      errorMap: () => ({ message: `Status must be one of: ${WAITLIST_STATUSES.join(', ')}` }),
    })
    .optional(),
  zone: zoneSchema.optional(),
  email: z.string().trim().toLowerCase().email().optional(),
  timeSlot: timeSlotSchema.optional(),
  active: booleanish.optional(),
});

export const promoteWaitlistSchema = z
  .object({
    tableId: objectIdSchema.optional(),
    date: isoDateSchema.optional(),
    timeSlot: timeSlotSchema.optional(),
    occasion: z.string().trim().max(100).optional(),
    dietaryNotes: z.string().trim().max(500).optional(),
  })
  .optional()
  .default({});

export default {
  waitlistPositionQuerySchema,
  waitlistQuerySchema,
  promoteWaitlistSchema,
};
