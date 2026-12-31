import { getAnalyticsOverview } from '../services/analytics.service.js';

/**
 * GET /api/admin/analytics?days=30
 * Admin-only operational analytics: daily covers, peak dining hours,
 * zone occupancy percentages and top pre-ordered dishes.
 */
export const getAdminAnalytics = async (req, res) => {
  const analytics = await getAnalyticsOverview({
    days: req.query.days,
    topLimit: req.query.topLimit,
  });

  res.status(200).json({
    status: 'success',
    data: { analytics },
  });
};

export default { getAdminAnalytics };
