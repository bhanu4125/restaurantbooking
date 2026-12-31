import { Router } from 'express';
import authRoutes from './auth.routes.js';
import availabilityRoutes from './availability.routes.js';
import reservationRoutes from './reservation.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/availability', availabilityRoutes);
router.use('/reservations', reservationRoutes);

export default router;
