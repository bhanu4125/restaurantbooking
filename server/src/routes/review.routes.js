import { Router } from 'express';
import {
  createReviewHandler,
  deleteReviewHandler,
  getReviewStatsHandler,
  listReviewsHandler,
  updateReviewHandler,
} from '../controllers/review.controller.js';
import { protect, restrictTo } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createReviewSchema,
  reviewQuerySchema,
  updateReviewSchema,
} from '../validators/reviewSchemas.js';

const router = Router();

router.get('/stats', getReviewStatsHandler);
router.get('/', validate(reviewQuerySchema, 'query'), listReviewsHandler);

// Verified guests may review completed reservations.
router.post('/', protect, validate(createReviewSchema), createReviewHandler);

// Admin moderation.
router.patch('/:id', protect, restrictTo('admin'), validate(updateReviewSchema), updateReviewHandler);
router.delete('/:id', protect, restrictTo('admin'), deleteReviewHandler);

export default router;
