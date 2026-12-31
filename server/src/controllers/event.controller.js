import {
  createEventInquiry,
  getEventInquiry,
  listEventInquiries,
  subscribeToNewsletter,
  updateEventInquiryStatus,
} from '../services/event.service.js';

/**
 * POST /api/events — public private-dining inquiry.
 */
export const createEventInquiryHandler = async (req, res) => {
  const inquiry = await createEventInquiry(req.body);
  res.status(201).json({
    status: 'success',
    message: 'Thank you — our events team will be in touch shortly.',
    data: { inquiry },
  });
};

/**
 * GET /api/events — host / admin listing with pagination and status counts.
 */
export const listEventInquiriesHandler = async (req, res) => {
  const result = await listEventInquiries(req.query);
  res.status(200).json({
    status: 'success',
    results: result.inquiries.length,
    data: result,
  });
};

export const getEventInquiryHandler = async (req, res) => {
  const inquiry = await getEventInquiry(req.params.id);
  res.status(200).json({
    status: 'success',
    data: { inquiry },
  });
};

export const updateEventInquiryStatusHandler = async (req, res) => {
  const inquiry = await updateEventInquiryStatus({ id: req.params.id, status: req.body.status });
  res.status(200).json({
    status: 'success',
    data: { inquiry },
  });
};

/**
 * POST /api/newsletter/subscribe
 */
export const subscribeNewsletterHandler = async (req, res) => {
  const result = await subscribeToNewsletter(req.body);
  res.status(result.alreadySubscribed ? 200 : 201).json({
    status: 'success',
    message: result.alreadySubscribed
      ? 'You are already on the list — thank you for reading.'
      : 'Welcome to the AMBRA letter.',
    data: {
      subscriber: result.subscriber,
      alreadySubscribed: result.alreadySubscribed,
      reactivated: result.reactivated,
    },
  });
};

export default {
  createEventInquiryHandler,
  listEventInquiriesHandler,
  getEventInquiryHandler,
  updateEventInquiryStatusHandler,
  subscribeNewsletterHandler,
};
