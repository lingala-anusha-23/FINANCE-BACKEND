const { get, query } = require('../config/database');

class DashboardService {
  static async getSummary(userId, filters = {}) {
    let sql = `
      SELECT 
        COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as total_income,
        COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as total_expenses,
        COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE -amount END), 0) as net_balance
      FROM financial_records 
      WHERE user_id = ?
    `;
    
    const params = [userId];
    
    if (filters.startDate) {
      sql += ' AND date >= ?';
      params.push(filters.startDate);
    }
    
    if (filters.endDate) {
      sql += ' AND date <= ?';
      params.push(filters.endDate);
    }
    
    return await get(sql, params);
  }
  
  static async getCategoryTotals(userId, type, filters = {}) {
    let sql = `
      SELECT 
        category,
        SUM(amount) as total
      FROM financial_records 
      WHERE user_id = ? AND type = ?
    `;
    
    const params = [userId, type];
    
    if (filters.startDate) {
      sql += ' AND date >= ?';
      params.push(filters.startDate);
    }
    
    if (filters.endDate) {
      sql += ' AND date <= ?';
      params.push(filters.endDate);
    }
    
    sql += ' GROUP BY category ORDER BY total DESC';
    
    return await query(sql, params);
  }
  
  static async getMonthlyTrends(userId, year) {
    const sql = `
      SELECT 
        strftime('%m', date) as month,
        type,
        SUM(amount) as total
      FROM financial_records 
      WHERE user_id = ? AND strftime('%Y', date) = ?
      GROUP BY strftime('%m', date), type
      ORDER BY month
    `;
    
    const results = await query(sql, [userId, year.toString()]);
    
    const trends = {};
    results.forEach(row => {
      const month = parseInt(row.month);
      if (!trends[month]) {
        trends[month] = { income: 0, expense: 0 };
      }
      trends[month][row.type] = parseFloat(row.total);
    });
    
    return trends;
  }
  
  static async getRecentActivity(userId, limit = 10) {
    const sql = `
      SELECT id, amount, type, category, date, description, created_at
      FROM financial_records 
      WHERE user_id = ?
      ORDER BY date DESC, created_at DESC
      LIMIT ?
    `;
    
    return await query(sql, [userId, limit]);
  }
}

module.exports = DashboardService;