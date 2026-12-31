import { Router } from 'express';
import {
  createMenuItem,
  deleteMenuItem,
  getMenuItem,
  listMenuItems,
  updateMenuItem,
} from '../controllers/menu.controller.js';
import { protect, restrictTo } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createMenuItemSchema,
  menuQuerySchema,
  updateMenuItemSchema,
} from '../validators/menuSchemas.js';

const router = Router();

router.get('/', validate(menuQuerySchema, 'query'), listMenuItems);
router.get('/:id', getMenuItem);

// Menu management is reserved for administrators.
router.post('/', protect, restrictTo('admin'), validate(createMenuItemSchema), createMenuItem);
router.patch('/:id', protect, restrictTo('admin'), validate(updateMenuItemSchema), updateMenuItem);
router.delete('/:id', protect, restrictTo('admin'), deleteMenuItem);

export default router;
