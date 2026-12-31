import Reservation from '../models/Reservation.js';
import Review from '../models/Review.js';
import AppError from '../utils/AppError.js';

/**
 * Aggregate rating statistics across every published review.
 */
export const getReviewStats = async () => {
  const [aggregation] = await Review.aggregate([
    {
      $facet: {
        summary: [
          {
            $group: {
              _id: null,
              totalReviews: { $sum: 1 },
              averageRating: { $avg: '$rating' },
              verifiedCount: { $sum: { $cond: ['$isVerified', 1, 0] } },
              featuredCount: { $sum: { $cond: ['$isFeatured', 1, 0] } },
            },
          },
        ],
        distribution: [
          { $group: { _id: '$rating', count: { $sum: 1 } } },
        ],
      },
    },
  ]);

  const summary = aggregation?.summary?.[0] || {
    totalReviews: 0,
    averageRating: 0,
    verifiedCount: 0,
    featuredCount: 0,
  };

  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  (aggregation?.distribution || []).forEach((row) => {
    distribution[row._id] = row.count;
  });

  return {
    totalReviews: summary.totalReviews,
    averageRating: summary.totalReviews
      ? Math.round(summary.averageRating * 10) / 10
      : 0,
    verifiedCount: summary.verifiedCount,
    featuredCount: summary.featuredCount,
    distribution,
  };
};

export const listReviews = async ({ featured, verified, rating, limit } = {}) => {
  const query = {};
  if (featured !== undefined) query.isFeatured = featured;
  if (verified !== undefined) query.isVerified = verified;
  if (rating !== undefined) query.rating = rating;

  let request = Review.find(query)
    .sort({ isFeatured: -1, createdAt: -1 })
    .populate('reservationId', 'confirmationCode date timeSlot tableId');

  if (limit) {
    request = request.limit(limit);
  }

  const [reviews, stats] = await Promise.all([request.lean(), getReviewStats()]);

  return { reviews, stats };
};

/**
 * Verified guest submission: only the owner of a completed reservation may
 * leave one review for that booking.
 */
export const createReview = async ({ payload, user }) => {
  const reservation = await Reservation.findById(payload.reservationId);
  if (!reservation) {
    throw new AppError('Reservation not found.', 404, { code: 'RESERVATION_NOT_FOUND' });
  }

  if (!reservation.userId || String(reservation.userId) !== String(user._id)) {
    throw new AppError('Only the guest who made this reservation can review it.', 403, {
      code: 'FORBIDDEN',
    });
  }

  if (reservation.status !== 'completed') {
    throw new AppError('Reviews can be submitted after your dining visit is completed.', 409, {
      code: 'RESERVATION_NOT_COMPLETED',
    });
  }

  const existing = await Review.exists({ reservationId: reservation._id });
  if (existing) {
    throw new AppError('You have already reviewed this reservation.', 409, {
      code: 'REVIEW_ALREADY_EXISTS',
    });
  }

  let review;
  try {
    review = await Review.create({
      userId: user._id,
      guestName: user.name || reservation.guestName,
      rating: payload.rating,
      quote: payload.quote,
      reservationId: reservation._id,
      isVerified: true,
    });
  } catch (error) {
    if (error?.code === 11000) {
      throw new AppError('You have already reviewed this reservation.', 409, {
        code: 'REVIEW_ALREADY_EXISTS',
      });
    }
    throw error;
  }

  return review;
};

export const updateReview = async ({ id, updates }) => {
  const review = await Review.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true,
  }).lean();

  if (!review) {
    throw new AppError('Review not found.', 404, { code: 'REVIEW_NOT_FOUND' });
  }

  return review;
};

export const deleteReview = async (id) => {
  const review = await Review.findByIdAndDelete(id).lean();
  if (!review) {
    throw new AppError('Review not found.', 404, { code: 'REVIEW_NOT_FOUND' });
  }
  return review;
};

export default { getReviewStats, listReviews, createReview, updateReview, deleteReview };
