import crypto from 'node:crypto';
import mongoose from 'mongoose';

// Service runs daily from 09:00 AM to 11:00 PM with half-hourly seatings.
export const RESTAURANT_HOURS = Object.freeze({
  opensAt: '09:00',
  closesAt: '23:00',
  opensLabel: '09:00 AM',
  closesLabel: '11:00 PM',
  slotIntervalMinutes: 30,
});

const buildTimeSlots = ({ opensAt, closesAt, slotIntervalMinutes }) => {
  const toMinutes = (value) => {
    const [hours, minutes] = value.split(':').map(Number);
    return hours * 60 + minutes;
  };
  const start = toMinutes(opensAt);
  const end = toMinutes(closesAt);
  const slots = [];

  for (let minutes = start; minutes <= end; minutes += slotIntervalMinutes) {
    const hours = String(Math.floor(minutes / 60)).padStart(2, '0');
    const remainder = String(minutes % 60).padStart(2, '0');
    slots.push(`${hours}:${remainder}`);
  }

  return slots;
};

export const TIME_SLOTS = Object.freeze(buildTimeSlots(RESTAURANT_HOURS));

export const RESERVATION_STATUSES = Object.freeze([
  'pending',
  'confirmed',
  'seated',
  'completed',
  'cancelled',
  'no-show',
]);

// Statuses that occupy a table and must stay unique per (date, timeSlot, tableId).
export const ACTIVE_RESERVATION_STATUSES = Object.freeze(['pending', 'confirmed', 'seated']);

// Avoid ambiguous characters (I, O, 0, 1) in guest-facing codes.
const CONFIRMATION_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const CONFIRMATION_CODE_PATTERN = /^AMB-[A-Z0-9]{4}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const generateConfirmationCode = () => {
  let suffix = '';
  for (let index = 0; index < 4; index += 1) {
    suffix += CONFIRMATION_ALPHABET[crypto.randomInt(0, CONFIRMATION_ALPHABET.length)];
  }
  return `AMB-${suffix}`;
};

const preOrderItemSchema = new mongoose.Schema(
  {
    menuItemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MenuItem',
      required: [true, 'Pre-order item must reference a menu item'],
    },
    quantity: {
      type: Number,
      min: [1, 'Quantity must be at least 1'],
      max: [20, 'Quantity cannot exceed 20'],
      default: 1,
    },
  },
  { _id: false },
);

const reservationSchema = new mongoose.Schema(
  {
    confirmationCode: {
      type: String,
      unique: true,
      uppercase: true,
      trim: true,
      default: generateConfirmationCode,
      match: [CONFIRMATION_CODE_PATTERN, 'Confirmation code must match AMB-XXXX'],
    },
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
    partySize: {
      type: Number,
      required: [true, 'Party size is required'],
      min: [1, 'Party size must be at least 1'],
      max: [20, 'For parties larger than 20, please submit a private events inquiry'],
    },
    date: {
      type: Date,
      required: [true, 'Reservation date is required'],
      // Normalize to UTC midnight so the compound uniqueness index is per calendar day.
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
    tableId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Table',
      required: [true, 'A table must be assigned to every reservation'],
    },
    status: {
      type: String,
      enum: {
        values: RESERVATION_STATUSES,
        message: '{VALUE} is not a valid reservation status',
      },
      default: 'confirmed',
    },
    occasion: {
      type: String,
      trim: true,
      default: '',
      maxlength: [100, 'Occasion cannot exceed 100 characters'],
    },
    dietaryNotes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Dietary notes cannot exceed 500 characters'],
    },
    preOrderItems: {
      type: [preOrderItemSchema],
      default: [],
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

// One active reservation per table, date and seating time — enforces no double-booking
// at the database level while allowing cancelled / completed history to remain.
reservationSchema.index(
  { date: 1, timeSlot: 1, tableId: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: [...ACTIVE_RESERVATION_STATUSES] } },
    name: 'unique_active_table_slot',
  },
);

reservationSchema.index({ userId: 1, date: -1 });
reservationSchema.index({ guestEmail: 1, date: -1 });
reservationSchema.index({ date: 1, status: 1 });

/**
 * Generate a confirmation code that is not currently in use.
 * (The unique index remains the final guard against concurrent collisions.)
 */
reservationSchema.statics.generateUniqueCode = async function generateUniqueCode() {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const code = generateConfirmationCode();
    const exists = await this.exists({ confirmationCode: code });
    if (!exists) {
      return code;
    }
  }

  throw new Error('Unable to generate a unique confirmation code');
};

const Reservation = mongoose.models.Reservation || mongoose.model('Reservation', reservationSchema);

export default Reservation;
