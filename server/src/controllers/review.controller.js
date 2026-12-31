import {
  createReview,
  deleteReview,
  getReviewStats,
  listReviews,
  updateReview,
} from '../services/review.service.js';

/**
 * GET /api/reviews?featured=true&limit=6
 * Returns reviews plus average rating statistics.
 */
export const listReviewsHandler = async (req, res) => {
  const { reviews, stats } = await listReviews(req.query);
  res.status(200).json({
    status: 'success',
    results: reviews.length,
    data: {
      reviews,
      items: reviews,
      stats,
    },
  });
};

export const getReviewStatsHandler = async (_req, res) => {
  const stats = await getReviewStats();
  res.status(200).json({
    status: 'success',
    data: { stats },
  });
};

/**
 * POST /api/reviews — verified guest submission for a completed booking.
 */
export const createReviewHandler = async (req, res) => {
  const review = await createReview({ payload: req.body, user: req.user });
  res.status(201).json({
    status: 'success',
    data: { review },
  });
};

/**
 * PATCH /api/reviews/:id — admin feature toggle.
 */
export const updateReviewHandler = async (req, res) => {
  const review = await updateReview({ id: req.params.id, updates: req.body });
  res.status(200).json({
    status: 'success',
    data: { review },
  });
};

/**
 * DELETE /api/reviews/:id — admin moderation.
 */
export const deleteReviewHandler = async (req, res) => {
  const review = await deleteReview(req.params.id);
  res.status(200).json({
    status: 'success',
    message: 'Review removed',
    data: { review },
  });
};

export default {
  listReviewsHandler,
  getReviewStatsHandler,
  createReviewHandler,
  updateReviewHandler,
  deleteReviewHandler,
};
