import {
  emitReservationCreated,
  emitReservationUpdated,
} from '../realtime/socket.js';
import AppError from '../utils/AppError.js';
import {
  cancelReservation,
  createReservation,
  getReservationById,
  getServiceHours,
  listMyReservations,
  listReservations,
  lookupReservation,
  updateReservation,
  updateReservationStatus,
} from '../services/reservation.service.js';

/**
 * POST /api/reservations — create with atomic double-booking protection.
 */
export const createReservationHandler = async (req, res) => {
  const reservation = await createReservation({ payload: req.body, user: req.user || null });
  emitReservationCreated(reservation);
  res.status(201).json({
    status: 'success',
    data: { reservation },
  });
};

/**
 * GET /api/reservations/lookup?confirmationCode=AMB-XXXX&email=guest@example.com
 */
export const lookupReservationHandler = async (req, res) => {
  const reservation = await lookupReservation({
    confirmationCode: req.query.confirmationCode,
    email: req.query.email,
  });
  res.status(200).json({
    status: 'success',
    data: { reservation },
  });
};

/**
 * GET /api/reservations/my (and /my-bookings)
 */
export const getMyReservations = async (req, res) => {
  const reservations = await listMyReservations(req.user._id);
  res.status(200).json({
    status: 'success',
    results: reservations.length,
    data: { reservations },
  });
};

/**
 * GET /api/reservations — host / admin listing with optional filters.
 */
export const listReservationsHandler = async (req, res) => {
  const reservations = await listReservations(req.query);
  res.status(200).json({
    status: 'success',
    results: reservations.length,
    data: { reservations },
  });
};

/**
 * GET /api/reservations/:id — owner or staff.
 */
export const getReservationHandler = async (req, res) => {
  const reservation = await getReservationById(req.params.id);
  const isOwner = reservation.userId
    && String(reservation.userId._id || reservation.userId) === String(req.user._id);
  const isStaff = ['host', 'admin'].includes(req.user.role);

  if (!isOwner && !isStaff) {
    throw new AppError('You do not have permission to view this reservation.', 403, { code: 'FORBIDDEN' });
  }

  res.status(200).json({
    status: 'success',
    data: { reservation },
  });
};

/**
 * PATCH /api/reservations/:id — reschedule or edit details.
 */
export const updateReservationHandler = async (req, res) => {
  const reservation = await updateReservation({
    id: req.params.id,
    payload: req.body,
    user: req.user,
  });
  emitReservationUpdated(reservation);
  res.status(200).json({
    status: 'success',
    data: { reservation },
  });
};

/**
 * DELETE /api/reservations/:id — cancel (owner or staff).
 */
export const cancelReservationHandler = async (req, res) => {
  const reservation = await cancelReservation({ id: req.params.id, user: req.user });
  emitReservationUpdated(reservation);
  res.status(200).json({
    status: 'success',
    message: 'Reservation cancelled',
    data: { reservation },
  });
};

/**
 * PATCH /api/reservations/:id/status — host / admin lifecycle action.
 */
export const updateReservationStatusHandler = async (req, res) => {
  const reservation = await updateReservationStatus({
    id: req.params.id,
    status: req.body.status,
  });
  emitReservationUpdated(reservation);
  res.status(200).json({
    status: 'success',
    data: { reservation },
  });
};

export const getReservationServiceHours = (_req, res) => {
  res.status(200).json({
    status: 'success',
    data: { hours: getServiceHours() },
  });
};

export default {
  createReservationHandler,
  lookupReservationHandler,
  getMyReservations,
  listReservationsHandler,
  getReservationHandler,
  updateReservationHandler,
  cancelReservationHandler,
  updateReservationStatusHandler,
  getReservationServiceHours,
};
