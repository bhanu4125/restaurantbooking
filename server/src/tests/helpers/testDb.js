import mongoose from 'mongoose';
import EventInquiry from '../../models/EventInquiry.js';
import MenuItem from '../../models/MenuItem.js';
import Reservation from '../../models/Reservation.js';
import Review from '../../models/Review.js';
import Table from '../../models/Table.js';
import User from '../../models/User.js';
import Waitlist from '../../models/Waitlist.js';

const TEST_MONGO_URI =
  process.env.MONGO_TEST_URI || 'mongodb://127.0.0.1:27017/ambra_test';

export async function connectTestDb() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }
  await mongoose.connect(TEST_MONGO_URI, {
    serverSelectionTimeoutMS: 5000,
  });
  await Promise.all([
    User.syncIndexes(),
    Table.syncIndexes(),
    MenuItem.syncIndexes(),
    Reservation.syncIndexes(),
    Waitlist.syncIndexes(),
    Review.syncIndexes(),
    EventInquiry.syncIndexes(),
  ]);
  return mongoose.connection;
}

export async function clearTestDb() {
  const { collections } = mongoose.connection;
  await Promise.all(
    Object.values(collections).map((collection) => collection.deleteMany({})),
  );
}

export async function disconnectTestDb() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
}

export function futureIsoDate(daysAhead = 5) {
  const date = new Date(Date.now() + daysAhead * 86_400_000);
  return date.toISOString().slice(0, 10);
}
