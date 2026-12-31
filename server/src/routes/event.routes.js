import { Router } from 'express';
import {
  createEventInquiryHandler,
  getEventInquiryHandler,
  listEventInquiriesHandler,
  updateEventInquiryStatusHandler,
} from '../controllers/event.controller.js';
import { protect, restrictTo } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createEventInquirySchema } from '../validators/bookingSchemas.js';
import { eventQuerySchema, updateEventStatusSchema } from '../validators/eventSchemas.js';

const router = Router();

// Public inquiry form.
router.post('/', validate(createEventInquirySchema), createEventInquiryHandler);

// Staff pipeline (host can view; admin manages status).
router.get('/', protect, restrictTo('host', 'admin'), validate(eventQuerySchema, 'query'), listEventInquiriesHandler);
router.get('/:id', protect, restrictTo('host', 'admin'), getEventInquiryHandler);
router.patch(
  '/:id/status',
  protect,
  restrictTo('admin'),
  validate(updateEventStatusSchema),
  updateEventInquiryStatusHandler,
);

export default router;
