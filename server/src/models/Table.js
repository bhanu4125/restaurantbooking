import mongoose from 'mongoose';

export const TABLE_ZONES = Object.freeze([
  'Intimate Dining',
  'Private Events',
  'Curated Wine Cellar',
  'Seasonal Outdoor Terrace',
]);

export const TABLE_STATUSES = Object.freeze([
  'available',
  'reserved',
  'seated',
  'cleaning',
]);

// Display labels used by the host floor plan and live status controls.
export const TABLE_STATUS_LABELS = Object.freeze({
  available: 'Available',
  reserved: 'Reserved',
  seated: 'Seated',
  cleaning: 'Cleaning',
});

export const TABLE_SHAPES = Object.freeze(['round', 'square', 'rectangle']);

const tableSchema = new mongoose.Schema(
  {
    tableNumber: {
      type: String,
      required: [true, 'Table number is required'],
      unique: true,
      trim: true,
      uppercase: true,
      minlength: [1, 'Table number is required'],
      maxlength: [10, 'Table number cannot exceed 10 characters'],
    },
    capacity: {
      type: Number,
      required: [true, 'Seating capacity is required'],
      min: [1, 'Capacity must be at least 1'],
      max: [20, 'Capacity cannot exceed 20'],
    },
    zone: {
      type: String,
      required: [true, 'Dining zone is required'],
      enum: {
        values: TABLE_ZONES,
        message: '{VALUE} is not a valid dining zone',
      },
      index: true,
    },
    // Floor-plan coordinates on a 0–100 percentage grid (x → right, y → down).
    x: {
      type: Number,
      required: [true, 'Floor-plan x coordinate is required'],
      min: [0, 'x coordinate cannot be negative'],
      max: [100, 'x coordinate cannot exceed 100'],
    },
    y: {
      type: Number,
      required: [true, 'Floor-plan y coordinate is required'],
      min: [0, 'y coordinate cannot be negative'],
      max: [100, 'y coordinate cannot exceed 100'],
    },
    shape: {
      type: String,
      enum: {
        values: TABLE_SHAPES,
        message: '{VALUE} is not a supported table shape',
      },
      default: 'round',
    },
    status: {
      type: String,
      enum: {
        values: TABLE_STATUSES,
        message: '{VALUE} is not a valid table status',
      },
      default: 'available',
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [160, 'Description cannot exceed 160 characters'],
    },
    isActive: {
      type: Boolean,
      default: true,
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

tableSchema.index({ zone: 1, status: 1 });
tableSchema.index({ zone: 1, capacity: 1 });

const Table = mongoose.models.Table || mongoose.model('Table', tableSchema);

export default Table;
