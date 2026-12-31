import { Router } from 'express';
import authRoutes from './auth.routes.js';
import availabilityRoutes from './availability.routes.js';
import menuRoutes from './menu.routes.js';
import reservationRoutes from './reservation.routes.js';
import tableRoutes from './table.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/availability', availabilityRoutes);
router.use('/reservations', reservationRoutes);
router.use('/tables', tableRoutes);
router.use('/menu', menuRoutes);

export default router;
