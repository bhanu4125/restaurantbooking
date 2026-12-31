import { Router } from 'express';
import {
  cancelWaitlistHandler,
  getMyWaitlistHandler,
  getWaitlistPositionByIdHandler,
  getWaitlistPositionHandler,
  joinWaitlistHandler,
  listWaitlistHandler,
  promoteWaitlistHandler,
  updateWaitlistStatusHandler,
} from '../controllers/waitlist.controller.js';
import { optionalAuth, protect, restrictTo } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createWaitlistSchema,
  updateWaitlistStatusSchema,
} from '../validators/bookingSchemas.js';
import {
  promoteWaitlistSchema,
  waitlistPositionQuerySchema,
  waitlistQuerySchema,
} from '../validators/waitlistSchemas.js';

const router = Router();

// Static paths before `/:id`.
router.get('/position', validate(waitlistPositionQuerySchema, 'query'), getWaitlistPositionHandler);
router.get('/my', protect, getMyWaitlistHandler);

router.post('/', optionalAuth, validate(createWaitlistSchema), joinWaitlistHandler);

router.get('/', protect, restrictTo('host', 'admin'), validate(waitlistQuerySchema, 'query'), listWaitlistHandler);

router.get('/:id/position', getWaitlistPositionByIdHandler);
router.patch(
  '/:id/status',
  protect,
  restrictTo('host', 'admin'),
  validate(updateWaitlistStatusSchema),
  updateWaitlistStatusHandler,
);
router.post(
  '/:id/promote',
  protect,
  restrictTo('host', 'admin'),
  validate(promoteWaitlistSchema),
  promoteWaitlistHandler,
);
router.delete('/:id', protect, cancelWaitlistHandler);

export default router;
