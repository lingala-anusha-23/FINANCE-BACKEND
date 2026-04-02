const DashboardService = require('../services/dashboardService');

class DashboardController {
    static async getSummary(req, res) {
        try {
            const { startDate, endDate } = req.query;
            const summary = await DashboardService.getSummary(req.user.id, { startDate, endDate });
            res.json(summary);
        } catch (error) {
            console.error('Summary error:', error);
            res.status(500).json({ error: 'Failed to fetch summary' });
        }
    }
    
    static async getCategoryTotals(req, res) {
        try {
            const { type, startDate, endDate } = req.query;
            
            if (!type || !['income', 'expense'].includes(type)) {
                return res.status(400).json({ error: 'Valid type (income/expense) is required' });
            }
            
            const categories = await DashboardService.getCategoryTotals(
                req.user.id, 
                type, 
                { startDate, endDate }
            );
            
            res.json(categories);
        } catch (error) {
            console.error('Category totals error:', error);
            res.status(500).json({ error: 'Failed to fetch category totals' });
        }
    }
    
    static async getMonthlyTrends(req, res) {
        try {
            const year = parseInt(req.query.year) || new Date().getFullYear();
            const trends = await DashboardService.getMonthlyTrends(req.user.id, year);
            res.json(trends);
        } catch (error) {
            console.error('Monthly trends error:', error);
            res.status(500).json({ error: 'Failed to fetch monthly trends' });
        }
    }
    
    static async getRecentActivity(req, res) {
        try {
            const limit = parseInt(req.query.limit) || 10;
            const activities = await DashboardService.getRecentActivity(req.user.id, limit);
            res.json(activities);
        } catch (error) {
            console.error('Recent activity error:', error);
            res.status(500).json({ error: 'Failed to fetch recent activity' });
        }
    }
    
    static async getCompleteDashboard(req, res) {
        try {
            const { startDate, endDate, year } = req.query;
            
            const [summary, incomeCategories, expenseCategories, trends, recentActivity] = await Promise.all([
                DashboardService.getSummary(req.user.id, { startDate, endDate }),
                DashboardService.getCategoryTotals(req.user.id, 'income', { startDate, endDate }),
                DashboardService.getCategoryTotals(req.user.id, 'expense', { startDate, endDate }),
                DashboardService.getMonthlyTrends(req.user.id, year || new Date().getFullYear()),
                DashboardService.getRecentActivity(req.user.id, 10)
            ]);
            
            res.json({
                summary,
                incomeByCategory: incomeCategories,
                expenseByCategory: expenseCategories,
                monthlyTrends: trends,
                recentActivity
            });
        } catch (error) {
            console.error('Dashboard error:', error);
            res.status(500).json({ error: 'Failed to fetch dashboard data' });
        }
    }
}

module.exports = DashboardController;