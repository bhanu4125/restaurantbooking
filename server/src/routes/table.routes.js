import { Router } from 'express';
import { getAvailability } from '../controllers/availability.controller.js';
import {
  getFloorPlan,
  getTable,
  listTables,
  updateTable,
  updateTableStatus,
} from '../controllers/table.controller.js';
import { protect, restrictTo } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { availabilityQuerySchema } from '../validators/availabilitySchemas.js';
import { tableQuerySchema, updateTableStatusSchema } from '../validators/tableSchemas.js';

const router = Router();

// Static paths before `/:id`.
router.get('/availability', validate(availabilityQuerySchema, 'query'), getAvailability);
router.get('/floor-plan', getFloorPlan);

router.get('/', validate(tableQuerySchema, 'query'), listTables);

router.patch(
  '/:id/status',
  protect,
  restrictTo('host', 'admin'),
  validate(updateTableStatusSchema),
  updateTableStatus,
);

router.patch('/:id', protect, restrictTo('admin'), updateTable);

router.get('/:id', getTable);

export default router;
