import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { connectDB, disconnectDB } from '../config/db.js';
import { env } from '../config/env.js';
import EventInquiry from '../models/EventInquiry.js';
import MenuItem from '../models/MenuItem.js';
import Reservation from '../models/Reservation.js';
import Review from '../models/Review.js';
import Table from '../models/Table.js';
import User from '../models/User.js';
import Waitlist from '../models/Waitlist.js';
import { retiredMenuItems, seedMenuItems } from './data/menuItems.js';
import { seedReservations } from './data/reservations.js';
import { seedReviews } from './data/reviews.js';
import { seedTables } from './data/tables.js';

/**
 * UTC midnight for a day offset relative to today.
 * Keeps the demo dataset "fresh" while staying deterministic within a run.
 */
const dateFromToday = (offsetDays = 0) => {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + offsetDays));
};

/**
 * Idempotent upsert: counts whether the document was created or updated.
 * Re-running the seed never duplicates tables, dishes, reservations or reviews.
 */
const upsertByFilter = async (Model, filter, data, counters) => {
  const exists = await Model.exists(filter);

  const doc = await Model.findOneAndUpdate(
    filter,
    { $set: data },
    {
      upsert: true,
      new: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    },
  );

  counters[exists ? 'updated' : 'created'] += 1;
  return doc;
};

/**
 * Create a demo account if missing; otherwise keep its profile in sync
 * (and reset the password only when it no longer matches the documented one).
 */
const ensureUser = async (spec) => {
  const email = spec.email.trim().toLowerCase();
  const existing = await User.findOne({ email }).select('+password');

  if (!existing) {
    const user = await User.create({
      name: spec.name,
      email,
      password: spec.password,
      role: spec.role,
      phone: spec.phone,
      dietaryPreferences: spec.dietaryPreferences,
    });
    return { user, created: true };
  }

  let changed = false;

  if (existing.name !== spec.name) {
    existing.name = spec.name;
    changed = true;
  }
  if (existing.role !== spec.role) {
    existing.role = spec.role;
    changed = true;
  }
  if (existing.phone !== spec.phone) {
    existing.phone = spec.phone;
    changed = true;
  }
  if (existing.dietaryPreferences.join('|') !== spec.dietaryPreferences.join('|')) {
    existing.dietaryPreferences = spec.dietaryPreferences;
    changed = true;
  }
  if (!existing.isActive) {
    existing.isActive = true;
    changed = true;
  }

  const passwordMatches = await existing.comparePassword(spec.password);
  if (!passwordMatches) {
    existing.password = spec.password;
    changed = true;
  }

  if (changed) {
    await existing.save();
  }

  return { user: existing, created: false };
};

/**
 * Seed the AMBRA demo dataset. Assumes an open MongoDB connection.
 * Safe to run repeatedly — every write is an idempotent upsert.
 */
export async function seedDatabase() {
  // Build collections and indexes first (including partial unique indexes)
  // so any schema/index problem fails loudly before data is written.
  await Promise.all([
    User.init(),
    Table.init(),
    MenuItem.init(),
    Reservation.init(),
    Review.init(),
    Waitlist.init(),
    EventInquiry.init(),
  ]);

  // ── 1. Demo accounts (admin / host / guest) ──────────────────
  const demoUsers = await Promise.all([
    ensureUser({
      name: env.seed.adminName,
      email: env.seed.adminEmail,
      password: env.seed.adminPassword,
      role: 'admin',
      phone: '+1 212 555 0101',
      dietaryPreferences: [],
    }),
    ensureUser({
      name: env.seed.hostName,
      email: env.seed.hostEmail,
      password: env.seed.hostPassword,
      role: 'host',
      phone: '+1 212 555 0102',
      dietaryPreferences: [],
    }),
    ensureUser({
      name: env.seed.guestName,
      email: env.seed.guestEmail,
      password: env.seed.guestPassword,
      role: 'guest',
      phone: '+1 212 555 0103',
      dietaryPreferences: ['Gluten-Free'],
    }),
  ]);

  const [adminUser, hostUser, guestUser] = demoUsers.map((entry) => entry.user);
  const createdUsers = demoUsers.filter((entry) => entry.created).length;
  const demoUsersByKey = { admin: adminUser, host: hostUser, guest: guestUser };

  // ── 2. Tables (16 across 4 zones with floor-plan coordinates) ─
  const tableCounters = { created: 0, updated: 0 };
  const tables = [];

  for (const table of seedTables) {
    const doc = await upsertByFilter(Table, { tableNumber: table.tableNumber }, table, tableCounters);
    tables.push(doc);
  }

  const tableByNumber = new Map(tables.map((table) => [table.tableNumber, table]));

  // ── 3. Menu items (40 seasonal & signature dishes) ───────────
  const menuCounters = { created: 0, updated: 0 };
  const menuItems = [];

  for (const item of seedMenuItems) {
    const doc = await upsertByFilter(MenuItem, { name: item.name }, item, menuCounters);
    menuItems.push(doc);
  }

  // Remove retired dish names left behind by earlier seed runs.
  const retiredResult = await MenuItem.deleteMany({ name: { $in: retiredMenuItems } });
  if (retiredResult.deletedCount) {
    console.log(`  Removed ${retiredResult.deletedCount} retired menu item(s)`);
  }

  const menuByName = new Map(menuItems.map((item) => [item.name, item]));

  // ── 4. Sample reservations (past + upcoming) ─────────────────
  const reservationCounters = { created: 0, updated: 0 };
  const reservationByCode = new Map();

  for (const spec of seedReservations) {
    const table = tableByNumber.get(spec.tableNumber);
    if (!table) {
      throw new Error(`Seed reservation ${spec.confirmationCode} references unknown table ${spec.tableNumber}`);
    }
    if (spec.partySize > table.capacity) {
      throw new Error(`Seed reservation ${spec.confirmationCode} party size exceeds ${spec.tableNumber} capacity`);
    }

    const linkedUser = spec.userKey ? demoUsersByKey[spec.userKey] : null;

    const preOrderItems = (spec.preOrder || []).map((entry) => {
      const menuItem = menuByName.get(entry.name);
      if (!menuItem) {
        throw new Error(`Seed reservation ${spec.confirmationCode} references unknown menu item "${entry.name}"`);
      }
      return { menuItemId: menuItem._id, quantity: entry.quantity || 1 };
    });

    const data = {
      confirmationCode: spec.confirmationCode,
      userId: linkedUser ? linkedUser._id : null,
      guestName: linkedUser ? linkedUser.name : spec.guestName,
      guestEmail: linkedUser ? linkedUser.email : spec.guestEmail,
      guestPhone: linkedUser ? linkedUser.phone : spec.guestPhone,
      partySize: spec.partySize,
      date: dateFromToday(spec.dayOffset),
      timeSlot: spec.timeSlot,
      tableId: table._id,
      status: spec.status,
      occasion: spec.occasion || '',
      dietaryNotes: spec.dietaryNotes || '',
      preOrderItems,
    };

    const doc = await upsertByFilter(Reservation, { confirmationCode: spec.confirmationCode }, data, reservationCounters);
    reservationByCode.set(spec.confirmationCode, doc);
  }

  // ── 5. Verified reviews tied to completed bookings ───────────
  const reviewCounters = { created: 0, updated: 0 };

  for (const review of seedReviews) {
    const reservation = reservationByCode.get(review.reservationCode);
    if (!reservation) {
      throw new Error(`Seed review references unknown reservation ${review.reservationCode}`);
    }

    const data = {
      userId: reservation.userId || null,
      guestName: reservation.userId ? reservation.guestName : review.guestName,
      rating: review.rating,
      quote: review.quote,
      reservationId: reservation._id,
      isVerified: true,
      isFeatured: Boolean(review.isFeatured),
    };

    await upsertByFilter(Review, { reservationId: reservation._id }, data, reviewCounters);
  }

  // ── 6. Summary ───────────────────────────────────────────────
  const [totalUsers, totalTables, totalMenuItems, totalReservations, totalReviews] = await Promise.all([
    User.countDocuments(),
    Table.countDocuments(),
    MenuItem.countDocuments(),
    Reservation.countDocuments(),
    Review.countDocuments(),
  ]);

  return {
    users: { created: createdUsers, total: totalUsers },
    tables: { ...tableCounters, total: totalTables },
    menuItems: { ...menuCounters, total: totalMenuItems },
    reservations: { ...reservationCounters, total: totalReservations },
    reviews: { ...reviewCounters, total: totalReviews },
    demoAccounts: [
      { role: 'admin', email: env.seed.adminEmail, password: env.seed.adminPassword },
      { role: 'host', email: env.seed.hostEmail, password: env.seed.hostPassword },
      { role: 'guest', email: env.seed.guestEmail, password: env.seed.guestPassword },
    ],
  };
}

const logSummary = (summary) => {
  console.log('\nAMBRA seed complete — idempotent upserts, safe to re-run.');
  console.log(`  Users          ${summary.users.total} total (${summary.users.created} created this run)`);
  console.log(`  Tables         ${summary.tables.total} total (${summary.tables.created} created, ${summary.tables.updated} updated)`);
  console.log(`  Menu items     ${summary.menuItems.total} total (${summary.menuItems.created} created, ${summary.menuItems.updated} updated)`);
  console.log(`  Reservations   ${summary.reservations.total} total (${summary.reservations.created} created, ${summary.reservations.updated} updated)`);
  console.log(`  Reviews        ${summary.reviews.total} total (${summary.reviews.created} created, ${summary.reviews.updated} updated)`);
  console.log('\n  Demo accounts');
  summary.demoAccounts.forEach(({ role, email, password }) => {
    console.log(`    ${role.padEnd(6)} ${email}  /  ${password}`);
  });
  console.log('');
};

const isDirectRun = () => {
  if (!process.argv[1]) {
    return false;
  }
  const invokedPath = path.resolve(process.argv[1]);
  const currentPath = fileURLToPath(import.meta.url);
  return process.platform === 'win32'
    ? invokedPath.toLowerCase() === currentPath.toLowerCase()
    : invokedPath === currentPath;
};

if (isDirectRun()) {
  try {
    await connectDB({ retries: 3, baseDelayMs: 500 });
    const summary = await seedDatabase();
    logSummary(summary);
    await disconnectDB();
  } catch (error) {
    console.error(`Seed failed: ${error.message}`);
    console.error(error.stack);
    await disconnectDB().catch(() => {});
    process.exitCode = 1;
  }
}
