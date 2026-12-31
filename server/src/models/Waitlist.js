import mongoose from 'mongoose';
import { TIME_SLOTS } from './Reservation.js';
import { TABLE_ZONES } from './Table.js';

export const WAITLIST_STATUSES = Object.freeze([
  'waiting',
  'notified',
  'seated',
  'expired',
  'cancelled',
]);

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const waitlistSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    guestName: {
      type: String,
      required: [true, 'Guest name is required'],
      trim: true,
      maxlength: [100, 'Guest name cannot exceed 100 characters'],
    },
    guestEmail: {
      type: String,
      required: [true, 'Guest email is required'],
      lowercase: true,
      trim: true,
      match: [EMAIL_PATTERN, 'Please provide a valid guest email address'],
    },
    guestPhone: {
      type: String,
      trim: true,
      default: '',
      maxlength: [30, 'Phone number cannot exceed 30 characters'],
    },
    date: {
      type: Date,
      required: [true, 'Waitlist date is required'],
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
    timeSlot: {
      type: String,
      required: [true, 'Time slot is required'],
      enum: {
        values: TIME_SLOTS,
        message: '{VALUE} is not an available seating time',
      },
    },
    partySize: {
      type: Number,
      required: [true, 'Party size is required'],
      min: [1, 'Party size must be at least 1'],
      max: [20, 'Party size cannot exceed 20'],
    },
    zone: {
      type: String,
      required: [true, 'Preferred zone is required'],
      enum: {
        values: TABLE_ZONES,
        message: '{VALUE} is not a valid dining zone',
      },
    },
    status: {
      type: String,
      enum: {
        values: WAITLIST_STATUSES,
        message: '{VALUE} is not a valid waitlist status',
      },
      default: 'waiting',
    },
    notifiedAt: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [300, 'Notes cannot exceed 300 characters'],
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

// Keep the notification timestamp in sync with the status lifecycle.
waitlistSchema.pre('validate', function syncNotifiedAt() {
  if (this.status === 'notified' && !this.notifiedAt) {
    this.notifiedAt = new Date();
  }

  if (this.status === 'waiting') {
    this.notifiedAt = null;
  }
});

waitlistSchema.index({ date: 1, timeSlot: 1, zone: 1, status: 1 });
waitlistSchema.index({ guestEmail: 1, date: -1 });
waitlistSchema.index({ status: 1, createdAt: 1 });

const Waitlist = mongoose.models.Waitlist || mongoose.model('Waitlist', waitlistSchema);

export default Waitlist;
