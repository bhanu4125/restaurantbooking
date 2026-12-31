import { z } from 'zod';
import { TIME_SLOTS } from '../models/Reservation.js';
import { TABLE_ZONES } from '../models/Table.js';

const isoDateSchema = z
  .string({ required_error: 'Date is required' })
  .trim()
  .refine((value) => /^\d{4}-\d{2}-\d{2}/.test(value) && !Number.isNaN(Date.parse(value)), {
    message: 'Date must be a valid date (YYYY-MM-DD)',
  });

export const availabilityQuerySchema = z.object({
  date: isoDateSchema,
  partySize: z.coerce
    .number({ invalid_type_error: 'Party size must be a number' })
    .int('Party size must be a whole number')
    .min(1, 'Party size must be at least 1')
    .max(20, 'For parties larger than 20, please submit a private events inquiry')
    .default(2),
  zone: z
    .enum(TABLE_ZONES, {
      errorMap: () => ({ message: `Zone must be one of: ${TABLE_ZONES.join(', ')}` }),
    })
    .optional(),
  timeSlot: z
    .enum(TIME_SLOTS, {
      errorMap: () => ({ message: `Time slot must be one of: ${TIME_SLOTS.join(', ')}` }),
    })
    .optional(),
});

export const lookupReservationQuerySchema = z.object({
  confirmationCode: z
    .string({ required_error: 'Confirmation code is required' })
    .trim()
    .toUpperCase()
    .regex(/^AMB-[A-Z0-9]{4}$/, 'Confirmation code must look like AMB-XXXX'),
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .toLowerCase()
    .email('Please provide a valid email address'),
});

export default { availabilityQuerySchema, lookupReservationQuerySchema };
