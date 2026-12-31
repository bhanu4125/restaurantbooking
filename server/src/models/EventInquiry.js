import mongoose from 'mongoose';
import { TABLE_ZONES } from './Table.js';

export const EVENT_TYPES = Object.freeze([
  'Private Dinner',
  'Corporate Event',
  'Wedding Reception',
  'Wine Tasting',
  'Celebration',
  'Other',
]);

export const EVENT_INQUIRY_STATUSES = Object.freeze([
  'new',
  'contacted',
  'touring',
  'confirmed',
  'closed',
]);

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const eventInquirySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Contact name is required'],
      trim: true,
      maxlength: [100, 'Contact name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
      match: [EMAIL_PATTERN, 'Please provide a valid email address'],
    },
    phone: {
      type: String,
      trim: true,
      default: '',
      maxlength: [30, 'Phone number cannot exceed 30 characters'],
    },
    eventType: {
      type: String,
      required: [true, 'Event type is required'],
      enum: {
        values: EVENT_TYPES,
        message: '{VALUE} is not a supported event type',
      },
      default: 'Private Dinner',
    },
    eventDate: {
      type: Date,
      required: [true, 'Preferred event date is required'],
      set: (value) => {
        if (!value) {
          return value;
        }
        const parsed = new Date(value);
        if (Number.isNaN(parsed.getTime())) {
          return value;
        }
        parsed.setUTCHours(0, 0, 0, 0);
        return parsed;
      },
    },
    guestCount: {
      type: Number,
      required: [true, 'Guest count is required'],
      min: [1, 'Guest count must be at least 1'],
      max: [200, 'For events above 200 guests, please contact our events team directly'],
    },
    zonePreference: {
      type: String,
      enum: {
        values: TABLE_ZONES,
        message: '{VALUE} is not a valid dining zone',
      },
    },
    message: {
      type: String,
      required: [true, 'Please tell us a little about your event'],
      trim: true,
      minlength: [10, 'Event details must be at least 10 characters'],
      maxlength: [2000, 'Event details cannot exceed 2000 characters'],
    },
    status: {
      type: String,
      enum: {
        values: EVENT_INQUIRY_STATUSES,
        message: '{VALUE} is not a valid inquiry status',
      },
      default: 'new',
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        delete ret.__v;
        return ret;
      },
    },
  },
);

eventInquirySchema.index({ status: 1, createdAt: -1 });
eventInquirySchema.index({ eventDate: 1 });
eventInquirySchema.index({ email: 1, createdAt: -1 });

const EventInquiry = mongoose.models.EventInquiry || mongoose.model('EventInquiry', eventInquirySchema);

export default EventInquiry;
