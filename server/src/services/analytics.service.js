import EventInquiry from '../models/EventInquiry.js';
import Reservation, { TIME_SLOTS } from '../models/Reservation.js';
import Subscriber from '../models/Subscriber.js';
import Table, { TABLE_STATUS_LABELS, TABLE_ZONES } from '../models/Table.js';
import Waitlist from '../models/Waitlist.js';
import {
  formatDateOnly,
  formatTimeLabel,
  todayUtc,
} from './availability.service.js';
import { getReviewStats } from './review.service.js';

const DAY_MS = 24 * 60 * 60 * 1000;

// Reservations that represent (or will represent) seated covers.
const COVER_STATUSES = Object.freeze(['pending', 'confirmed', 'seated', 'completed']);

const round = (value, decimals = 1) => {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
};

const percent = (part, whole) => (whole > 0 ? round((part / whole) * 100, 2) : 0);

const buildDateRange = (days) => {
  const to = todayUtc();
  const from = new Date(to.getTime() - (days - 1) * DAY_MS);
  return { from, to };
};

const buildDaySeries = ({ from, days, rowsByDate }) => Array.from({ length: days }, (_, index) => {
  const date = new Date(from.getTime() + index * DAY_MS);
  const key = formatDateOnly(date);
  const row = rowsByDate.get(key) || {};

  return {
    date: key,
    dayLabel: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }),
    dayOfWeek: date.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }),
    covers: row.covers || 0,
    reservations: row.reservations || 0,
    cancelled: row.cancelled || 0,
    noShow: row.noShow || 0,
  };
});

const buildPeakHours = (hourRows) => {
  const rows = hourRows.map((row) => ({
    timeSlot: row._id,
    label: formatTimeLabel(row._id),
    covers: row.covers,
    reservations: row.reservations,
  }));

  rows.sort((a, b) => b.covers - a.covers || a.timeSlot.localeCompare(b.timeSlot));

  return rows.map((row, index) => ({
    ...row,
    share: 0,
    isPeak: index === 0 && row.covers > 0,
  }));
};

const buildZoneOccupancy = ({
  tables,
  reservations,
  days,
}) => TABLE_ZONES.map((zone) => {
  const zoneTables = tables.filter((table) => table.zone === zone);
  const zoneTableIds = new Set(zoneTables.map((table) => String(table._id)));
  const zoneReservations = reservations.filter((reservation) => zoneTableIds.has(String(reservation.tableId)));

  const statusCounts = zoneTables.reduce((accumulator, table) => {
    accumulator[table.status] = (accumulator[table.status] || 0) + 1;
    return accumulator;
  }, Object.fromEntries(Object.keys(TABLE_STATUS_LABELS).map((key) => [key, 0])));

  const totalCapacity = zoneTables.reduce((sum, table) => sum + table.capacity, 0);
  const covers = zoneReservations.reduce((sum, reservation) => sum + reservation.partySize, 0);
  const bookedSlots = zoneReservations.length;

  // Total bookable table-slots across every seating and day in the window.
  const tableCount = zoneTables.length;
  const slotsPerDay = TIME_SLOTS.length;
  const totalSlots = tableCount * slotsPerDay * days;

  // Peak utilisation: busiest single (date, seating) for the zone.
  const perSlot = new Map();
  zoneReservations.forEach((reservation) => {
    const key = `${formatDateOnly(reservation.date)}|${reservation.timeSlot}`;
    perSlot.set(key, (perSlot.get(key) || 0) + 1);
  });

  let peak = { date: null, timeSlot: null, tablesBooked: 0 };
  perSlot.forEach((tablesBooked, key) => {
    if (tablesBooked > peak.tablesBooked) {
      const [date, timeSlot] = key.split('|');
      peak = { date, timeSlot, tablesBooked };
    }
  });

  return {
    zone,
    tables: tableCount,
    totalCapacity,
    covers,
    bookedSlots,
    totalSlots,
    occupancyRate: percent(bookedSlots, totalSlots),
    peakOccupancyRate: tableCount > 0 ? percent(peak.tablesBooked, tableCount) : 0,
    peakSlot: tableCount > 0 && peak.tablesBooked > 0
      ? {
        date: peak.date,
        timeSlot: peak.timeSlot,
        label: formatTimeLabel(peak.timeSlot),
        tablesBooked: peak.tablesBooked,
        tables: tableCount,
      }
      : null,
    coversPerTable: tableCount > 0 ? round(covers / tableCount, 1) : 0,
    statusCounts,
  };
});

/**
 * Compute the full admin analytics payload for the trailing `days` window:
 * daily covers, peak dining hours, zone occupancy percentages, top pre-ordered
 * dishes and an operations summary.
 */
export const getAnalyticsOverview = async ({ days = 30, topLimit = 8 }) => {
  const { from, to } = buildDateRange(days);

  const [
    dailyRows,
    hourRows,
    tables,
    rangeReservations,
    upcomingAggregation,
    tableStatusRows,
    waitlistWaiting,
    reviewStats,
    newEventInquiries,
    activeSubscribers,
    topPreOrderedDishes,
  ] = await Promise.all([
    Reservation.aggregate([
      { $match: { date: { $gte: from, $lte: to } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date', timezone: 'UTC' } },
          covers: {
            $sum: { $cond: [{ $in: ['$status', COVER_STATUSES] }, '$partySize', 0] },
          },
          reservations: {
            $sum: { $cond: [{ $in: ['$status', COVER_STATUSES] }, 1, 0] },
          },
          cancelled: {
            $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] },
          },
          noShow: {
            $sum: { $cond: [{ $eq: ['$status', 'no-show'] }, 1, 0] },
          },
        },
      },
    ]),
    Reservation.aggregate([
      {
        $match: {
          date: { $gte: from, $lte: to },
          status: { $in: COVER_STATUSES },
        },
      },
      {
        $group: {
          _id: '$timeSlot',
          covers: { $sum: '$partySize' },
          reservations: { $sum: 1 },
        },
      },
    ]),
    Table.find({ isActive: true }).select('tableNumber zone capacity status').lean(),
    Reservation.find({
      date: { $gte: from, $lte: to },
      status: { $in: COVER_STATUSES },
    })
      .select('tableId date timeSlot partySize status')
      .lean(),
    Reservation.aggregate([
      {
        $match: {
          date: { $gt: to },
          status: { $in: ['pending', 'confirmed'] },
        },
      },
      {
        $group: {
          _id: null,
          reservations: { $sum: 1 },
          covers: { $sum: '$partySize' },
        },
      },
    ]),
    Table.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Waitlist.countDocuments({ status: { $in: ['waiting', 'notified'] } }),
    getReviewStats(),
    EventInquiry.countDocuments({ status: 'new' }),
    Subscriber.countDocuments({ isActive: true }),
    Reservation.aggregate([
      {
        $match: {
          date: { $gte: from, $lte: to },
          status: { $in: COVER_STATUSES },
        },
      },
      { $unwind: '$preOrderItems' },
      {
        $group: {
          _id: '$preOrderItems.menuItemId',
          quantity: { $sum: '$preOrderItems.quantity' },
          orderCount: { $sum: 1 },
        },
      },
      { $sort: { quantity: -1, orderCount: -1 } },
      { $limit: topLimit },
      {
        $lookup: {
          from: 'menuitems',
          localField: '_id',
          foreignField: '_id',
          as: 'menuItem',
        },
      },
      { $unwind: { path: '$menuItem', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          menuItemId: '$_id',
          name: { $ifNull: ['$menuItem.name', 'Unknown dish'] },
          category: { $ifNull: ['$menuItem.category', 'Uncategorised'] },
          price: { $ifNull: ['$menuItem.price', 0] },
          imageUrl: { $ifNull: ['$menuItem.imageUrl', ''] },
          isSignature: { $ifNull: ['$menuItem.isSignature', false] },
          quantity: 1,
          orderCount: 1,
        },
      },
    ]),
  ]);

  const rowsByDate = new Map(dailyRows.map((row) => [row._id, row]));
  const dailyCovers = buildDaySeries({ from, days, rowsByDate });

  const totals = dailyCovers.reduce(
    (accumulator, day) => ({
      covers: accumulator.covers + day.covers,
      reservations: accumulator.reservations + day.reservations,
      cancelled: accumulator.cancelled + day.cancelled,
      noShow: accumulator.noShow + day.noShow,
    }),
    { covers: 0, reservations: 0, cancelled: 0, noShow: 0 },
  );

  const totalBookings = totals.reservations + totals.cancelled + totals.noShow;
  const upcoming = upcomingAggregation[0] || { reservations: 0, covers: 0 };

  const tableStatusSummary = Object.fromEntries(
    Object.keys(TABLE_STATUS_LABELS).map((key) => [key, 0]),
  );
  tableStatusRows.forEach((row) => {
    tableStatusSummary[row._id] = row.count;
  });
  const totalTables = tables.length;

  const peakHours = buildPeakHours(hourRows);
  const totalPeakCovers = peakHours.reduce((sum, row) => sum + row.covers, 0);
  peakHours.forEach((row) => {
    row.share = totalPeakCovers > 0 ? round((row.covers / totalPeakCovers) * 100, 1) : 0;
  });

  const zoneOccupancy = buildZoneOccupancy({
    tables,
    reservations: rangeReservations,
    days,
  });

  const dishes = topPreOrderedDishes.map((dish) => ({
    ...dish,
    revenue: round(dish.quantity * dish.price, 2),
  }));

  const summary = {
    totalReservations: totals.reservations,
    totalCovers: totals.covers,
    averagePartySize: totals.reservations > 0 ? round(totals.covers / totals.reservations, 1) : 0,
    cancelledReservations: totals.cancelled,
    noShowReservations: totals.noShow,
    cancellationRate: percent(totals.cancelled + totals.noShow, totalBookings),
    upcomingReservations: upcoming.reservations,
    upcomingCovers: upcoming.covers,
    totalTables,
    totalCapacity: tables.reduce((sum, table) => sum + table.capacity, 0),
    tableStatusSummary,
    seatedTables: tableStatusSummary.seated || 0,
    availableTables: tableStatusSummary.available || 0,
    waitlistWaiting,
    averageRating: reviewStats.averageRating,
    totalReviews: reviewStats.totalReviews,
    newEventInquiries,
    activeSubscribers,
    peakHour: peakHours[0] || null,
  };

  return {
    range: {
      days,
      from: formatDateOnly(from),
      to: formatDateOnly(to),
      timezone: 'UTC',
    },
    summary,
    dailyCovers,
    peakHours,
    peakDiningHours: peakHours,
    zoneOccupancy,
    topPreOrderedDishes: dishes,
    generatedAt: new Date().toISOString(),
  };
};

export default { getAnalyticsOverview };
