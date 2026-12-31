import Reservation, {
  ACTIVE_RESERVATION_STATUSES,
  RESTAURANT_HOURS,
  TIME_SLOTS,
} from '../models/Reservation.js';
import Table from '../models/Table.js';
import AppError from '../utils/AppError.js';

/**
 * Normalize any date-like value to UTC midnight (the reservation calendar day).
 */
export const toUtcMidnight = (value) => {
  const parsed = value instanceof Date ? new Date(value.getTime()) : new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new AppError('Date must be a valid date (YYYY-MM-DD)', 400, { code: 'INVALID_DATE' });
  }
  return new Date(Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate()));
};

export const formatDateOnly = (date) => toUtcMidnight(date).toISOString().slice(0, 10);

export const todayUtc = () => toUtcMidnight(new Date());

/** "09:00" → "9:00 AM", "23:00" → "11:00 PM" */
export const formatTimeLabel = (timeSlot) => {
  const [hourText, minute] = String(timeSlot).split(':');
  const hour = Number(hourText);
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour}:${minute} ${suffix}`;
};

export const PUBLIC_TABLE_FIELDS = 'tableNumber capacity zone shape status x y description';

const serializeTable = (table) => ({
  _id: table._id,
  tableNumber: table.tableNumber,
  capacity: table.capacity,
  zone: table.zone,
  shape: table.shape,
  status: table.status,
  x: table.x,
  y: table.y,
  description: table.description,
});

/**
 * Return bookable tables for one seating: active, large enough, in the requested
 * zone, and without an active reservation for that date / time slot.
 */
export const getAvailableTablesForSlot = async ({
  date,
  timeSlot,
  partySize,
  zone,
  excludeReservationId = null,
}) => {
  const day = toUtcMidnight(date);
  const tableQuery = {
    isActive: true,
    capacity: { $gte: partySize },
  };
  if (zone) {
    tableQuery.zone = zone;
  }

  const tables = await Table.find(tableQuery).sort({ zone: 1, tableNumber: 1 }).lean();

  if (tables.length === 0) {
    return [];
  }

  const reservationQuery = {
    date: day,
    timeSlot,
    status: { $in: [...ACTIVE_RESERVATION_STATUSES] },
    tableId: { $in: tables.map((table) => table._id) },
  };
  if (excludeReservationId) {
    reservationQuery._id = { $ne: excludeReservationId };
  }

  const bookedTableIds = await Reservation.distinct('tableId', reservationQuery);
  const booked = new Set(bookedTableIds.map((id) => String(id)));

  // Tables flagged for cleaning are temporarily unavailable for today's seatings.
  const isToday = formatDateOnly(day) === formatDateOnly(todayUtc());

  return tables
    .filter((table) => !booked.has(String(table._id)))
    .filter((table) => !(isToday && table.status === 'cleaning'))
    .map(serializeTable);
};

/**
 * Availability grid for a calendar day across every seating time (09:00 – 23:00).
 *
 * @param {object} params
 * @param {string|Date} params.date       Calendar day (YYYY-MM-DD)
 * @param {number} params.partySize       1–20
 * @param {string} [params.zone]          Optional dining zone filter
 * @param {string} [params.timeSlot]      Optional single seating to inspect
 */
export const calculateAvailability = async ({ date, partySize = 2, zone, timeSlot }) => {
  const day = toUtcMidnight(date);

  if (day.getTime() < todayUtc().getTime()) {
    throw new AppError('Date cannot be in the past', 400, { code: 'DATE_IN_PAST' });
  }

  const tableQuery = {
    isActive: true,
    capacity: { $gte: partySize },
  };
  if (zone) {
    tableQuery.zone = zone;
  }

  const candidateTables = await Table.find(tableQuery).sort({ zone: 1, tableNumber: 1 }).lean();

  const slotsToInspect = timeSlot ? [timeSlot] : [...TIME_SLOTS];

  const reservations = candidateTables.length
    ? await Reservation.find({
      date: day,
      status: { $in: [...ACTIVE_RESERVATION_STATUSES] },
      timeSlot: { $in: slotsToInspect },
      tableId: { $in: candidateTables.map((table) => table._id) },
    })
      .select('timeSlot tableId')
      .lean()
    : [];

  const bookedBySlot = new Map();
  reservations.forEach((reservation) => {
    if (!bookedBySlot.has(reservation.timeSlot)) {
      bookedBySlot.set(reservation.timeSlot, new Set());
    }
    bookedBySlot.get(reservation.timeSlot).add(String(reservation.tableId));
  });

  const isToday = formatDateOnly(day) === formatDateOnly(todayUtc());

  const slots = slotsToInspect.map((slot) => {
    const booked = bookedBySlot.get(slot) || new Set();
    const availableTables = candidateTables
      .filter((table) => !booked.has(String(table._id)))
      .filter((table) => !(isToday && table.status === 'cleaning'))
      .map(serializeTable);

    return {
      timeSlot: slot,
      label: formatTimeLabel(slot),
      available: availableTables.length > 0,
      availableTableCount: availableTables.length,
      bookedTableCount: booked.size,
      availableTables,
    };
  });

  return {
    date: formatDateOnly(day),
    dayOfWeek: day.toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' }),
    partySize,
    zone: zone || null,
    hours: {
      opensAt: RESTAURANT_HOURS.opensAt,
      closesAt: RESTAURANT_HOURS.closesAt,
      label: `${RESTAURANT_HOURS.opensLabel} - ${RESTAURANT_HOURS.closesLabel}`,
    },
    totalCandidateTables: candidateTables.length,
    slotCount: slots.length,
    availableSlotCount: slots.filter((slot) => slot.available).length,
    isAvailable: slots.some((slot) => slot.available),
    slots,
  };
};

export default { calculateAvailability, getAvailableTablesForSlot, formatTimeLabel, toUtcMidnight };
