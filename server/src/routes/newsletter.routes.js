import { Router } from 'express';
import { subscribeNewsletterHandler } from '../controllers/event.controller.js';
import { validate } from '../middleware/validate.js';
import { newsletterSubscribeSchema } from '../validators/eventSchemas.js';

const router = Router();

router.post('/subscribe', validate(newsletterSubscribeSchema), subscribeNewsletterHandler);
router.post('/', validate(newsletterSubscribeSchema), subscribeNewsletterHandler);

export default router;
