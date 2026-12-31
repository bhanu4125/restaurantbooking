import MenuItem from '../models/MenuItem.js';
import Reservation, {
  ACTIVE_RESERVATION_STATUSES,
  RESTAURANT_HOURS,
} from '../models/Reservation.js';
import Table from '../models/Table.js';
import AppError from '../utils/AppError.js';
import { formatDateOnly, toUtcMidnight, todayUtc } from './availability.service.js';

export const RESERVATION_POPULATE = [
  { path: 'tableId', select: 'tableNumber capacity zone shape status x y description' },
  { path: 'preOrderItems.menuItemId', select: 'name price category imageUrl isSignature' },
  { path: 'userId', select: 'name email role' },
];

const findPopulated = (query) => Reservation.findOne(query).populate(RESERVATION_POPULATE);

const isStaff = (user) => ['host', 'admin'].includes(user?.role);

const assertOwnerOrStaff = (reservation, user) => {
  const isOwner = reservation.userId && String(reservation.userId._id || reservation.userId) === String(user?._id);
  if (!isOwner && !isStaff(user)) {
    throw new AppError('You do not have permission to manage this reservation.', 403, { code: 'FORBIDDEN' });
  }
};

/**
 * Resolve pre-ordered menu items and verify each is currently available.
 */
const resolvePreOrderItems = async (items = []) => {
  if (!items.length) {
    return [];
  }

  const ids = [...new Set(items.map((item) => String(item.menuItemId)))];
  const menuItems = await MenuItem.find({ _id: { $in: ids } });
  const byId = new Map(menuItems.map((item) => [String(item._id), item]));

  return items.map((item) => {
    const menuItem = byId.get(String(item.menuItemId));
    if (!menuItem) {
      throw new AppError('One of the selected dishes is no longer on the menu.', 400, {
        code: 'MENU_ITEM_NOT_FOUND',
        errors: [{ field: 'preOrderItems', message: `Menu item ${item.menuItemId} was not found` }],
      });
    }
    if (!menuItem.isAvailable) {
      throw new AppError(`"${menuItem.name}" is currently unavailable for pre-order.`, 400, {
        code: 'MENU_ITEM_UNAVAILABLE',
        errors: [{ field: 'preOrderItems', message: `${menuItem.name} is unavailable` }],
      });
    }
    return { menuItemId: menuItem._id, quantity: item.quantity || 1 };
  });
};

const assertTableFits = (table, partySize) => {
  if (!table) {
    throw new AppError('The selected table could not be found.', 404, { code: 'TABLE_NOT_FOUND' });
  }
  if (!table.isActive) {
    throw new AppError('The selected table is not currently available for bookings.', 409, {
      code: 'TABLE_INACTIVE',
    });
  }
  if (partySize > table.capacity) {
    throw new AppError(
      `Table ${table.tableNumber} seats up to ${table.capacity} guests; please choose a larger table.`,
      422,
      {
        code: 'PARTY_EXCEEDS_CAPACITY',
        errors: [{ field: 'tableId', message: `Capacity is ${table.capacity}` }],
      },
    );
  }
};

const assertSlotFree = async ({ date, timeSlot, tableId, excludeId = null }) => {
  const query = {
    date: toUtcMidnight(date),
    timeSlot,
    tableId,
    status: { $in: [...ACTIVE_RESERVATION_STATUSES] },
  };
  if (excludeId) {
    query._id = { $ne: excludeId };
  }

  const conflict = await Reservation.exists(query);
  if (conflict) {
    throw new AppError('That table has just been taken for this seating time. Please choose another table or time.', 409, {
      code: 'TABLE_ALREADY_BOOKED',
      errors: [{ field: 'timeSlot', message: 'This table is already booked for the selected seating' }],
    });
  }
};

const isDuplicateKeyError = (error) => error?.code === 11000;

/**
 * Create a reservation. The partial unique index on
 * (date, timeSlot, tableId) for active statuses is the final concurrency guard:
 * two simultaneous requests for the same slot can never both succeed.
 */
export const createReservation = async ({ payload, user = null }) => {
  const date = toUtcMidnight(payload.date);
  if (date.getTime() < todayUtc().getTime()) {
    throw new AppError('Reservations cannot be made for a date in the past.', 400, {
      code: 'DATE_IN_PAST',
      errors: [{ field: 'date', message: 'Date cannot be in the past' }],
    });
  }

  const table = await Table.findById(payload.tableId);
  assertTableFits(table, payload.partySize);
  await assertSlotFree({ date, timeSlot: payload.timeSlot, tableId: table._id });

  const preOrderItems = await resolvePreOrderItems(payload.preOrderItems);
  let confirmationCode = await Reservation.generateUniqueCode();

  let reservation = null;
  for (let attempt = 0; attempt < 2 && !reservation; attempt += 1) {
    try {
      reservation = await Reservation.create({
        confirmationCode,
        userId: user ? user._id : null,
        guestName: payload.guestName,
        guestEmail: payload.guestEmail,
        guestPhone: payload.guestPhone || '',
        partySize: payload.partySize,
        date,
        timeSlot: payload.timeSlot,
        tableId: table._id,
        status: 'confirmed',
        occasion: payload.occasion || '',
        dietaryNotes: payload.dietaryNotes || '',
        preOrderItems,
      });
    } catch (error) {
      if (!isDuplicateKeyError(error)) {
        throw error;
      }

      const duplicateFields = Object.keys(error.keyPattern || error.keyValue || {});
      const isCodeCollision = duplicateFields.length === 1 && duplicateFields[0] === 'confirmationCode';

      if (isCodeCollision && attempt === 0) {
        // Extremely unlikely code collision — retry once with a fresh code.
        confirmationCode = await Reservation.generateUniqueCode();
        continue;
      }

      throw new AppError('That table has just been taken for this seating time. Please choose another table or time.', 409, {
        code: 'TABLE_ALREADY_BOOKED',
        errors: [{ field: 'timeSlot', message: 'This table is already booked for the selected seating' }],
      });
    }
  }

  return findPopulated({ _id: reservation._id });
};

export const getReservationById = async (id) => {
  const reservation = await findPopulated({ _id: id });
  if (!reservation) {
    throw new AppError('Reservation not found.', 404, { code: 'RESERVATION_NOT_FOUND' });
  }
  return reservation;
};

/**
 * Guest lookup using the confirmation code plus the email used to book.
 */
export const lookupReservation = async ({ confirmationCode, email }) => {
  const reservation = await findPopulated({
    confirmationCode: confirmationCode.trim().toUpperCase(),
    guestEmail: email.trim().toLowerCase(),
  });

  if (!reservation) {
    throw new AppError('No reservation matches that confirmation code and email.', 404, {
      code: 'RESERVATION_NOT_FOUND',
    });
  }

  return reservation;
};

export const listMyReservations = async (userId) => Reservation.find({ userId })
  .sort({ date: -1, timeSlot: -1 })
  .populate(RESERVATION_POPULATE);

export const listReservations = async ({ date, status, zone, tableId, email } = {}) => {
  const query = {};
  if (date) {
    query.date = toUtcMidnight(date);
  }
  if (status) {
    query.status = status;
  }
  if (tableId) {
    query.tableId = tableId;
  }
  if (email) {
    query.guestEmail = email.toLowerCase();
  }

  const reservations = await Reservation.find(query)
    .sort({ date: 1, timeSlot: 1 })
    .populate(RESERVATION_POPULATE);

  const filtered = zone
    ? reservations.filter((reservation) => reservation.tableId?.zone === zone)
    : reservations;

  return filtered;
};

/**
 * Reschedule / edit a reservation. Owners and staff may move the booking to a
 * new date, time, table, party size, occasion, notes or pre-order.
 */
export const updateReservation = async ({ id, payload, user }) => {
  const reservation = await Reservation.findById(id);
  if (!reservation) {
    throw new AppError('Reservation not found.', 404, { code: 'RESERVATION_NOT_FOUND' });
  }
  assertOwnerOrStaff(reservation, user);

  if (['cancelled', 'completed', 'no-show'].includes(reservation.status)) {
    throw new AppError('This reservation can no longer be modified.', 409, {
      code: 'RESERVATION_NOT_MODIFIABLE',
    });
  }

  const nextDate = payload.date ? toUtcMidnight(payload.date) : reservation.date;
  if (payload.date && nextDate.getTime() < todayUtc().getTime()) {
    throw new AppError('Reservations cannot be moved to a date in the past.', 400, {
      code: 'DATE_IN_PAST',
      errors: [{ field: 'date', message: 'Date cannot be in the past' }],
    });
  }

  const nextTableId = payload.tableId || reservation.tableId;
  const nextTimeSlot = payload.timeSlot || reservation.timeSlot;
  const nextPartySize = payload.partySize || reservation.partySize;

  const slotChanged = String(nextTableId) !== String(reservation.tableId)
    || nextTimeSlot !== reservation.timeSlot
    || nextDate.getTime() !== new Date(reservation.date).getTime();

  if (payload.tableId || payload.partySize) {
    const table = await Table.findById(nextTableId);
    assertTableFits(table, nextPartySize);
    if (slotChanged || String(nextTableId) !== String(reservation.tableId)) {
      await assertSlotFree({
        date: nextDate,
        timeSlot: nextTimeSlot,
        tableId: nextTableId,
        excludeId: reservation._id,
      });
    }
  } else if (slotChanged) {
    await assertSlotFree({
      date: nextDate,
      timeSlot: nextTimeSlot,
      tableId: nextTableId,
      excludeId: reservation._id,
    });
  }

  if (payload.preOrderItems) {
    reservation.preOrderItems = await resolvePreOrderItems(payload.preOrderItems);
  }

  reservation.date = nextDate;
  reservation.timeSlot = nextTimeSlot;
  reservation.tableId = nextTableId;
  reservation.partySize = nextPartySize;
  if (payload.occasion !== undefined) reservation.occasion = payload.occasion;
  if (payload.dietaryNotes !== undefined) reservation.dietaryNotes = payload.dietaryNotes;

  try {
    await reservation.save();
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new AppError('That table is already booked for the requested seating time.', 409, {
        code: 'TABLE_ALREADY_BOOKED',
        errors: [{ field: 'timeSlot', message: 'This table is already booked for the selected seating' }],
      });
    }
    throw error;
  }

  return findPopulated({ _id: reservation._id });
};

export const cancelReservation = async ({ id, user }) => {
  const reservation = await Reservation.findById(id);
  if (!reservation) {
    throw new AppError('Reservation not found.', 404, { code: 'RESERVATION_NOT_FOUND' });
  }
  assertOwnerOrStaff(reservation, user);

  if (reservation.status === 'cancelled') {
    return findPopulated({ _id: reservation._id });
  }
  if (reservation.status === 'completed') {
    throw new AppError('Completed reservations cannot be cancelled.', 409, {
      code: 'RESERVATION_NOT_CANCELLABLE',
    });
  }

  reservation.status = 'cancelled';
  await reservation.save();
  return findPopulated({ _id: reservation._id });
};

export const updateReservationStatus = async ({ id, status }) => {
  const reservation = await Reservation.findById(id);
  if (!reservation) {
    throw new AppError('Reservation not found.', 404, { code: 'RESERVATION_NOT_FOUND' });
  }

  reservation.status = status;
  await reservation.save();
  return findPopulated({ _id: reservation._id });
};

export const getServiceHours = () => ({
  opensAt: RESTAURANT_HOURS.opensAt,
  closesAt: RESTAURANT_HOURS.closesAt,
  label: `${RESTAURANT_HOURS.opensLabel} - ${RESTAURANT_HOURS.closesLabel}`,
  slotIntervalMinutes: RESTAURANT_HOURS.slotIntervalMinutes,
});

export const dateHelpers = { formatDateOnly };
