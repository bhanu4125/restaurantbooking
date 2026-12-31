import { Router } from 'express';
import { getAdminAnalytics } from '../controllers/analytics.controller.js';
import { protect, restrictTo } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { analyticsQuerySchema } from '../validators/analyticsSchemas.js';

const router = Router();

// Every admin route requires an authenticated administrator.
router.use(protect, restrictTo('admin'));

router.get('/analytics', validate(analyticsQuerySchema, 'query'), getAdminAnalytics);

export default router;
