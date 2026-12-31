import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    guestName: {
      type: String,
      required: [true, 'Reviewer name is required'],
      trim: true,
      maxlength: [100, 'Reviewer name cannot exceed 100 characters'],
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5'],
      validate: {
        validator: Number.isInteger,
        message: 'Rating must be a whole number between 1 and 5',
      },
    },
    quote: {
      type: String,
      required: [true, 'Review text is required'],
      trim: true,
      minlength: [10, 'Review text must be at least 10 characters'],
      maxlength: [1000, 'Review text cannot exceed 1000 characters'],
    },
    // Verified booking reference — links the review to a completed reservation.
    reservationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Reservation',
      default: null,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    isFeatured: {
      type: Boolean,
      default: false,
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

// A review tied to a reservation is always a verified-booking review.
reviewSchema.pre('validate', function markVerified() {
  if (this.reservationId) {
    this.isVerified = true;
  }
});

// At most one review per reservation; standalone reviews leave reservationId null.
reviewSchema.index(
  { reservationId: 1 },
  {
    unique: true,
    partialFilterExpression: { reservationId: { $type: 'objectId' } },
    name: 'one_review_per_reservation',
  },
);

reviewSchema.index({ isFeatured: 1, createdAt: -1 });
reviewSchema.index({ rating: 1 });
reviewSchema.index({ userId: 1, createdAt: -1 });

const Review = mongoose.models.Review || mongoose.model('Review', reviewSchema);

export default Review;
