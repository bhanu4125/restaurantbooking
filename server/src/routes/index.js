import { Router } from 'express';
import authRoutes from './auth.routes.js';
import availabilityRoutes from './availability.routes.js';
import menuRoutes from './menu.routes.js';
import reservationRoutes from './reservation.routes.js';
import reviewRoutes from './review.routes.js';
import tableRoutes from './table.routes.js';
import waitlistRoutes from './waitlist.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/availability', availabilityRoutes);
router.use('/reservations', reservationRoutes);
router.use('/tables', tableRoutes);
router.use('/menu', menuRoutes);
router.use('/waitlist', waitlistRoutes);
router.use('/reviews', reviewRoutes);

export default router;
