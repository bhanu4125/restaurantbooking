import Waitlist from '../models/Waitlist.js';
import AppError from '../utils/AppError.js';
import { formatDateOnly, getAvailableTablesForSlot, toUtcMidnight, todayUtc } from './availability.service.js';
import { createReservation } from './reservation.service.js';

const QUEUE_STATUSES = ['waiting', 'notified'];
const AVERAGE_TURN_MINUTES = 15;

const computePosition = async (entry) => {
  if (!QUEUE_STATUSES.includes(entry.status)) {
    return {
      position: null,
      aheadCount: 0,
      queueLength: 0,
      estimatedWaitMinutes: 0,
      inQueue: false,
    };
  }

  const queue = await Waitlist.find({
    date: entry.date,
    timeSlot: entry.timeSlot,
    zone: entry.zone,
    status: { $in: QUEUE_STATUSES },
  })
    .sort({ createdAt: 1, _id: 1 })
    .select('_id status createdAt')
    .lean();

  const index = queue.findIndex((candidate) => String(candidate._id) === String(entry._id));
  const position = index >= 0 ? index + 1 : queue.length + 1;
  const aheadCount = Math.max(position - 1, 0);

  return {
    position,
    aheadCount,
    queueLength: queue.length,
    estimatedWaitMinutes: aheadCount * AVERAGE_TURN_MINUTES,
    inQueue: true,
  };
};

const withPosition = async (entry) => {
  const position = await computePosition(entry);
  return { ...position, entry };
};

/**
 * POST /api/waitlist — join a zone queue for a date and seating.
 * Re-submitting for the same guest / date / time / zone refreshes the active entry.
 */
export const joinWaitlist = async ({ payload, user = null }) => {
  const date = toUtcMidnight(payload.date);
  if (date.getTime() < todayUtc().getTime()) {
    throw new AppError('You cannot join the waitlist for a date in the past.', 400, {
      code: 'DATE_IN_PAST',
      errors: [{ field: 'date', message: 'Date cannot be in the past' }],
    });
  }

  const existing = await Waitlist.findOne({
    guestEmail: payload.guestEmail,
    date,
    timeSlot: payload.timeSlot,
    zone: payload.zone,
    status: { $in: QUEUE_STATUSES },
  });

  let entry;
  let alreadyOnWaitlist = false;

  if (existing) {
    existing.guestName = payload.guestName;
    existing.guestPhone = payload.guestPhone || existing.guestPhone;
    existing.partySize = payload.partySize;
    existing.notes = payload.notes || '';
    if (user && !existing.userId) {
      existing.userId = user._id;
    }
    entry = await existing.save();
    alreadyOnWaitlist = true;
  } else {
    entry = await Waitlist.create({
      userId: user ? user._id : null,
      guestName: payload.guestName,
      guestEmail: payload.guestEmail,
      guestPhone: payload.guestPhone || '',
      date,
      timeSlot: payload.timeSlot,
      partySize: payload.partySize,
      zone: payload.zone,
      status: 'waiting',
      notes: payload.notes || '',
    });
  }

  const position = await computePosition(entry);
  return { ...position, alreadyOnWaitlist, entry };
};

/**
 * Position lookup by entry id or by guest email (+ optional date/time/zone filters).
 */
export const getWaitlistPosition = async ({ entryId, email, date, timeSlot, zone }) => {
  let entry;

  if (entryId) {
    entry = await Waitlist.findById(entryId);
  } else {
    const query = { guestEmail: email };
    if (date) query.date = toUtcMidnight(date);
    if (timeSlot) query.timeSlot = timeSlot;
    if (zone) query.zone = zone;
    entry = await Waitlist.findOne(query).sort({ createdAt: -1 });
  }

  if (!entry) {
    throw new AppError('No waitlist entry was found for those details.', 404, {
      code: 'WAITLIST_ENTRY_NOT_FOUND',
    });
  }

  return withPosition(entry);
};

export const listMyWaitlist = async (userId) => {
  const entries = await Waitlist.find({ userId }).sort({ date: -1, createdAt: -1 }).lean();
  return Promise.all(entries.map(async (entry) => ({
    ...entry,
    ...(QUEUE_STATUSES.includes(entry.status) ? await computePosition(entry) : { position: null, inQueue: false }),
  })));
};

export const listWaitlist = async ({ date, status, zone, email, timeSlot, active } = {}) => {
  const query = {};
  if (date) query.date = toUtcMidnight(date);
  if (status) query.status = status;
  if (zone) query.zone = zone;
  if (email) query.guestEmail = email;
  if (timeSlot) query.timeSlot = timeSlot;
  if (active === true) query.status = { $in: QUEUE_STATUSES };
  if (active === false) query.status = { $nin: QUEUE_STATUSES };

  const entries = await Waitlist.find(query).sort({ date: 1, createdAt: 1 }).lean();

  return Promise.all(entries.map(async (entry) => ({
    ...entry,
    date: formatDateOnly(entry.date),
    ...(QUEUE_STATUSES.includes(entry.status)
      ? await computePosition(entry)
      : { position: null, aheadCount: 0, queueLength: 0, estimatedWaitMinutes: 0, inQueue: false }),
  })));
};

export const updateWaitlistStatus = async ({ id, status }) => {
  const entry = await Waitlist.findById(id);
  if (!entry) {
    throw new AppError('Waitlist entry not found.', 404, { code: 'WAITLIST_ENTRY_NOT_FOUND' });
  }

  entry.status = status;
  await entry.save();
  return withPosition(entry);
};

export const cancelWaitlistEntry = async ({ id, user }) => {
  const entry = await Waitlist.findById(id);
  if (!entry) {
    throw new AppError('Waitlist entry not found.', 404, { code: 'WAITLIST_ENTRY_NOT_FOUND' });
  }

  const isOwner = entry.userId && String(entry.userId) === String(user._id);
  const isStaff = ['host', 'admin'].includes(user.role);
  if (!isOwner && !isStaff) {
    throw new AppError('You do not have permission to cancel this waitlist entry.', 403, { code: 'FORBIDDEN' });
  }

  if (entry.status === 'cancelled') {
    return withPosition(entry);
  }
  if (['seated', 'expired'].includes(entry.status)) {
    throw new AppError('This waitlist entry can no longer be cancelled.', 409, {
      code: 'WAITLIST_NOT_CANCELLABLE',
    });
  }

  entry.status = 'cancelled';
  await entry.save();
  return withPosition(entry);
};

/**
 * POST /api/waitlist/:id/promote — convert a waiting guest into a confirmed reservation.
 * Picks the requested table (if provided) or the first available table in the preferred
 * zone (falling back to any zone). Uses the atomic reservation creation guard so a
 * race with another booking can never double-book the table.
 */
export const promoteWaitlistEntry = async ({ id, payload = {} }) => {
  const entry = await Waitlist.findById(id);
  if (!entry) {
    throw new AppError('Waitlist entry not found.', 404, { code: 'WAITLIST_ENTRY_NOT_FOUND' });
  }
  if (!QUEUE_STATUSES.includes(entry.status)) {
    throw new AppError('Only waiting or notified guests can be promoted to a reservation.', 409, {
      code: 'WAITLIST_NOT_PROMOTABLE',
    });
  }

  const date = payload.date ? toUtcMidnight(payload.date) : entry.date;
  if (date.getTime() < todayUtc().getTime()) {
    throw new AppError('The waitlist date is in the past and cannot be promoted.', 400, {
      code: 'DATE_IN_PAST',
    });
  }
  const timeSlot = payload.timeSlot || entry.timeSlot;

  let chosenTable = null;

  if (payload.tableId) {
    const available = await getAvailableTablesForSlot({
      date,
      timeSlot,
      partySize: entry.partySize,
    });
    chosenTable = available.find((table) => String(table._id) === String(payload.tableId));
  } else {
    const preferred = await getAvailableTablesForSlot({
      date,
      timeSlot,
      partySize: entry.partySize,
      zone: entry.zone,
    });
    chosenTable = preferred[0] || null;
    if (!chosenTable) {
      const fallback = await getAvailableTablesForSlot({
        date,
        timeSlot,
        partySize: entry.partySize,
      });
      chosenTable = fallback[0] || null;
    }
  }

  if (!chosenTable) {
    throw new AppError('No suitable table is available for that seating. Try another time or table.', 409, {
      code: 'NO_TABLE_AVAILABLE',
    });
  }

  const reservation = await createReservation({
    payload: {
      tableId: String(chosenTable._id),
      date: formatDateOnly(date),
      timeSlot,
      partySize: entry.partySize,
      guestName: entry.guestName,
      guestEmail: entry.guestEmail,
      guestPhone: entry.guestPhone || '',
      occasion: payload.occasion || '',
      dietaryNotes: payload.dietaryNotes ?? entry.notes ?? '',
      preOrderItems: [],
    },
    user: entry.userId ? { _id: entry.userId } : null,
  });

  entry.status = 'seated';
  entry.notifiedAt = entry.notifiedAt || new Date();
  await entry.save();

  return { reservation, waitlistEntry: entry };
};
