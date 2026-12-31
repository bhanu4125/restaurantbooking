import { calculateAvailability } from '../services/availability.service.js';

/**
 * GET /api/availability?date=YYYY-MM-DD&partySize=2&zone=Intimate%20Dining
 */
export const getAvailability = async (req, res) => {
  const { date, partySize, zone, timeSlot } = req.query;
  const availability = await calculateAvailability({ date, partySize, zone, timeSlot });

  res.status(200).json({
    status: 'success',
    data: { availability },
  });
};

export default { getAvailability };
