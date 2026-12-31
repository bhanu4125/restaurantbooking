import { Router } from 'express';
import { getAvailability } from '../controllers/availability.controller.js';
import {
  cancelReservationHandler,
  createReservationHandler,
  getMyReservations,
  getReservationHandler,
  listReservationsHandler,
  lookupReservationHandler,
  updateReservationHandler,
  updateReservationStatusHandler,
} from '../controllers/reservation.controller.js';
import { optionalAuth, protect, restrictTo } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  availabilityQuerySchema,
  lookupReservationQuerySchema,
} from '../validators/availabilitySchemas.js';
import {
  createReservationSchema,
  updateReservationSchema,
  updateReservationStatusSchema,
} from '../validators/bookingSchemas.js';

const router = Router();

// ── Public discovery ─────────────────────────────────────────
router.get('/availability', validate(availabilityQuerySchema, 'query'), getAvailability);
router.get('/lookup', validate(lookupReservationQuerySchema, 'query'), lookupReservationHandler);

// ── Guest account ────────────────────────────────────────────
router.get('/my', protect, getMyReservations);
router.get('/my-bookings', protect, getMyReservations);

// ── Create (guests may book with or without an account) ─────
router.post('/', optionalAuth, validate(createReservationSchema), createReservationHandler);

// ── Staff listing ────────────────────────────────────────────
router.get('/', protect, restrictTo('host', 'admin'), listReservationsHandler);

// ── Single reservation lifecycle ─────────────────────────────
router.get('/:id', protect, getReservationHandler);
router.patch('/:id', protect, validate(updateReservationSchema), updateReservationHandler);
router.delete('/:id', protect, cancelReservationHandler);
router.patch(
  '/:id/status',
  protect,
  restrictTo('host', 'admin'),
  validate(updateReservationStatusSchema),
  updateReservationStatusHandler,
);

export default router;
