import EventInquiry, { EVENT_INQUIRY_STATUSES } from '../models/EventInquiry.js';
import Subscriber from '../models/Subscriber.js';
import AppError from '../utils/AppError.js';
import { toUtcMidnight, todayUtc } from './availability.service.js';

export const createEventInquiry = async (payload) => {
  const eventDate = toUtcMidnight(payload.eventDate);
  if (eventDate.getTime() < todayUtc().getTime()) {
    throw new AppError('The event date cannot be in the past.', 400, {
      code: 'EVENT_DATE_IN_PAST',
      errors: [{ field: 'eventDate', message: 'Event date cannot be in the past' }],
    });
  }

  const inquiry = await EventInquiry.create({
    ...payload,
    eventDate,
    status: 'new',
  });

  return inquiry;
};

export const listEventInquiries = async ({ status, eventType, page = 1, limit = 20 }) => {
  const query = {};
  if (status) query.status = status;
  if (eventType) query.eventType = eventType;

  const skip = (page - 1) * limit;
  const [inquiries, total, statusCounts] = await Promise.all([
    EventInquiry.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    EventInquiry.countDocuments(query),
    EventInquiry.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
  ]);

  const counts = Object.fromEntries(EVENT_INQUIRY_STATUSES.map((key) => [key, 0]));
  statusCounts.forEach((row) => {
    counts[row._id] = row.count;
  });

  return {
    inquiries,
    pagination: {
      total,
      page,
      limit,
      pages: Math.max(Math.ceil(total / limit), 1),
    },
    statusCounts: counts,
  };
};

export const getEventInquiry = async (id) => {
  const inquiry = await EventInquiry.findById(id).lean();
  if (!inquiry) {
    throw new AppError('Event inquiry not found.', 404, { code: 'EVENT_INQUIRY_NOT_FOUND' });
  }
  return inquiry;
};

export const updateEventInquiryStatus = async ({ id, status }) => {
  const inquiry = await EventInquiry.findByIdAndUpdate(
    id,
    { status },
    { new: true, runValidators: true },
  ).lean();

  if (!inquiry) {
    throw new AppError('Event inquiry not found.', 404, { code: 'EVENT_INQUIRY_NOT_FOUND' });
  }
  return inquiry;
};

/**
 * Idempotent newsletter subscription: re-subscribing an active address is a
 * no-op, and a previously unsubscribed address is quietly reactivated.
 */
export const subscribeToNewsletter = async ({ email, source = 'landing-page' }) => {
  const existing = await Subscriber.findOne({ email });

  if (existing) {
    if (existing.isActive) {
      return { subscriber: existing, alreadySubscribed: true, reactivated: false };
    }

    existing.isActive = true;
    existing.unsubscribedAt = null;
    existing.source = source || existing.source;
    existing.subscribedAt = new Date();
    await existing.save();
    return { subscriber: existing, alreadySubscribed: false, reactivated: true };
  }

  const subscriber = await Subscriber.create({ email, source, isActive: true });
  return { subscriber, alreadySubscribed: false, reactivated: false };
};

export default {
  createEventInquiry,
  listEventInquiries,
  getEventInquiry,
  updateEventInquiryStatus,
  subscribeToNewsletter,
};
