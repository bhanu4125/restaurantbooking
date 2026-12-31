import { z } from 'zod';
import { EVENT_TYPES } from '../models/EventInquiry.js';
import { RESERVATION_STATUSES, TIME_SLOTS } from '../models/Reservation.js';
import { TABLE_ZONES } from '../models/Table.js';
import { WAITLIST_STATUSES } from '../models/Waitlist.js';

const objectIdSchema = z
  .string({ required_error: 'Identifier is required' })
  .regex(/^[0-9a-fA-F]{24}$/, 'Must be a valid identifier');

const isoDateSchema = z
  .string({ required_error: 'Date is required' })
  .refine((value) => !Number.isNaN(Date.parse(value)), {
    message: 'Date must be a valid date (YYYY-MM-DD)',
  });

const emailSchema = z
  .string({ required_error: 'Email is required' })
  .trim()
  .toLowerCase()
  .email('Please provide a valid email address');

const timeSlotSchema = z.enum(TIME_SLOTS, {
  errorMap: () => ({ message: `Time slot must be one of: ${TIME_SLOTS.join(', ')}` }),
});

const zoneSchema = z.enum(TABLE_ZONES, {
  errorMap: () => ({ message: `Zone must be one of: ${TABLE_ZONES.join(', ')}` }),
});

const partySizeSchema = z.coerce
  .number({ invalid_type_error: 'Party size must be a number' })
  .int('Party size must be a whole number')
  .min(1, 'Party size must be at least 1')
  .max(20, 'For parties larger than 20, please submit a private events inquiry');

const preOrderItemsSchema = z
  .array(
    z.object({
      menuItemId: objectIdSchema,
      quantity: z.coerce
        .number()
        .int('Quantity must be a whole number')
        .min(1, 'Quantity must be at least 1')
        .max(20, 'Quantity cannot exceed 20 per item')
        .default(1),
    }),
  )
  .max(20, 'You can pre-order up to 20 items');

export const createReservationSchema = z.object({
  tableId: objectIdSchema,
  date: isoDateSchema,
  timeSlot: timeSlotSchema,
  partySize: partySizeSchema,
  guestName: z
    .string({ required_error: 'Guest name is required' })
    .trim()
    .min(2, 'Guest name must be at least 2 characters')
    .max(100, 'Guest name cannot exceed 100 characters'),
  guestEmail: emailSchema,
  guestPhone: z.string().trim().max(30, 'Phone number cannot exceed 30 characters').optional().default(''),
  occasion: z.string().trim().max(100, 'Occasion cannot exceed 100 characters').optional().default(''),
  dietaryNotes: z.string().trim().max(500, 'Dietary notes cannot exceed 500 characters').optional().default(''),
  preOrderItems: preOrderItemsSchema.optional().default([]),
});

export const updateReservationSchema = z
  .object({
    tableId: objectIdSchema.optional(),
    date: isoDateSchema.optional(),
    timeSlot: timeSlotSchema.optional(),
    partySize: partySizeSchema.optional(),
    occasion: z.string().trim().max(100, 'Occasion cannot exceed 100 characters').optional(),
    dietaryNotes: z.string().trim().max(500, 'Dietary notes cannot exceed 500 characters').optional(),
    preOrderItems: preOrderItemsSchema.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update',
  });

export const updateReservationStatusSchema = z.object({
  status: z.enum(RESERVATION_STATUSES, {
    errorMap: () => ({ message: `Status must be one of: ${RESERVATION_STATUSES.join(', ')}` }),
  }),
});

export const createWaitlistSchema = z.object({
  guestName: z
    .string({ required_error: 'Guest name is required' })
    .trim()
    .min(2, 'Guest name must be at least 2 characters')
    .max(100, 'Guest name cannot exceed 100 characters'),
  guestEmail: emailSchema,
  guestPhone: z.string().trim().max(30, 'Phone number cannot exceed 30 characters').optional().default(''),
  date: isoDateSchema,
  timeSlot: timeSlotSchema,
  partySize: partySizeSchema,
  zone: zoneSchema,
  notes: z.string().trim().max(300, 'Notes cannot exceed 300 characters').optional().default(''),
});

export const updateWaitlistStatusSchema = z.object({
  status: z.enum(WAITLIST_STATUSES, {
    errorMap: () => ({ message: `Status must be one of: ${WAITLIST_STATUSES.join(', ')}` }),
  }),
});

export const createEventInquirySchema = z.object({
  name: z
    .string({ required_error: 'Contact name is required' })
    .trim()
    .min(2, 'Contact name must be at least 2 characters')
    .max(100, 'Contact name cannot exceed 100 characters'),
  email: emailSchema,
  phone: z.string().trim().max(30, 'Phone number cannot exceed 30 characters').optional().default(''),
  eventType: z.enum(EVENT_TYPES, {
    errorMap: () => ({ message: `Event type must be one of: ${EVENT_TYPES.join(', ')}` }),
  }),
  eventDate: isoDateSchema,
  guestCount: z.coerce
    .number({ invalid_type_error: 'Guest count must be a number' })
    .int('Guest count must be a whole number')
    .min(1, 'Guest count must be at least 1')
    .max(200, 'For events above 200 guests, please contact our events team directly'),
  zonePreference: zoneSchema.optional(),
  message: z
    .string({ required_error: 'Event details are required' })
    .trim()
    .min(10, 'Event details must be at least 10 characters')
    .max(2000, 'Event details cannot exceed 2000 characters'),
});
