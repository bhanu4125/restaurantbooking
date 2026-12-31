import { emitReservationCreated, emitWaitlistUpdated } from '../realtime/socket.js';
import {
  cancelWaitlistEntry,
  getWaitlistPosition,
  joinWaitlist,
  listMyWaitlist,
  listWaitlist,
  promoteWaitlistEntry,
  updateWaitlistStatus,
} from '../services/waitlist.service.js';

/**
 * POST /api/waitlist — join the queue and receive a live position.
 */
export const joinWaitlistHandler = async (req, res) => {
  const result = await joinWaitlist({ payload: req.body, user: req.user || null });
  emitWaitlistUpdated(result.entry, {
    position: result.position,
    queueLength: result.queueLength,
  });
  res.status(result.alreadyOnWaitlist ? 200 : 201).json({
    status: 'success',
    data: {
      entry: result.entry,
      position: result.position,
      aheadCount: result.aheadCount,
      queueLength: result.queueLength,
      estimatedWaitMinutes: result.estimatedWaitMinutes,
      alreadyOnWaitlist: result.alreadyOnWaitlist,
    },
  });
};

/**
 * GET /api/waitlist/position?email=guest@example.com&date=YYYY-MM-DD
 */
export const getWaitlistPositionHandler = async (req, res) => {
  const result = await getWaitlistPosition(req.query);
  res.status(200).json({
    status: 'success',
    data: {
      entry: result.entry,
      position: result.position,
      aheadCount: result.aheadCount,
      queueLength: result.queueLength,
      estimatedWaitMinutes: result.estimatedWaitMinutes,
      inQueue: result.inQueue,
    },
  });
};

/**
 * GET /api/waitlist/:id/position
 */
export const getWaitlistPositionByIdHandler = async (req, res) => {
  const result = await getWaitlistPosition({ entryId: req.params.id });
  res.status(200).json({
    status: 'success',
    data: {
      entry: result.entry,
      position: result.position,
      aheadCount: result.aheadCount,
      queueLength: result.queueLength,
      estimatedWaitMinutes: result.estimatedWaitMinutes,
      inQueue: result.inQueue,
    },
  });
};

/**
 * GET /api/waitlist/my — signed-in guest's entries.
 */
export const getMyWaitlistHandler = async (req, res) => {
  const entries = await listMyWaitlist(req.user._id);
  res.status(200).json({
    status: 'success',
    results: entries.length,
    data: { entries },
  });
};

/**
 * GET /api/waitlist — host / admin listing.
 */
export const listWaitlistHandler = async (req, res) => {
  const entries = await listWaitlist(req.query);
  res.status(200).json({
    status: 'success',
    results: entries.length,
    data: { entries },
  });
};

/**
 * PATCH /api/waitlist/:id/status — host / admin lifecycle change.
 */
export const updateWaitlistStatusHandler = async (req, res) => {
  const result = await updateWaitlistStatus({ id: req.params.id, status: req.body.status });
  emitWaitlistUpdated(result.entry, {
    position: result.position,
    queueLength: result.queueLength,
  });
  res.status(200).json({
    status: 'success',
    data: {
      entry: result.entry,
      position: result.position,
      aheadCount: result.aheadCount,
      queueLength: result.queueLength,
      estimatedWaitMinutes: result.estimatedWaitMinutes,
    },
  });
};

/**
 * POST /api/waitlist/:id/promote — host / admin promotes a guest to a reservation.
 */
export const promoteWaitlistHandler = async (req, res) => {
  const { reservation, waitlistEntry } = await promoteWaitlistEntry({
    id: req.params.id,
    payload: req.body,
  });
  emitReservationCreated(reservation);
  emitWaitlistUpdated(waitlistEntry, { position: null, queueLength: null });
  res.status(201).json({
    status: 'success',
    data: { reservation, waitlistEntry },
  });
};

/**
 * DELETE /api/waitlist/:id — cancel own entry (or any entry as staff).
 */
export const cancelWaitlistHandler = async (req, res) => {
  const result = await cancelWaitlistEntry({ id: req.params.id, user: req.user });
  emitWaitlistUpdated(result.entry, {
    position: result.position,
    queueLength: result.queueLength,
  });
  res.status(200).json({
    status: 'success',
    data: { entry: result.entry },
  });
};

export default {
  joinWaitlistHandler,
  getWaitlistPositionHandler,
  getWaitlistPositionByIdHandler,
  getMyWaitlistHandler,
  listWaitlistHandler,
  updateWaitlistStatusHandler,
  promoteWaitlistHandler,
  cancelWaitlistHandler,
};
