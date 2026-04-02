const express = require('express');
const DashboardController = require('../controllers/dashboardController');
const { authMiddleware, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(authMiddleware);

// All authenticated users can access dashboard (viewers, analysts, admins)
router.get('/summary', DashboardController.getSummary);
router.get('/categories', DashboardController.getCategoryTotals);
router.get('/trends', DashboardController.getMonthlyTrends);
router.get('/recent', DashboardController.getRecentActivity);
router.get('/complete', DashboardController.getCompleteDashboard);

module.exports = router;