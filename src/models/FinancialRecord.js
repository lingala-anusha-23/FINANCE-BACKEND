const { get, run, query } = require('../config/database');

class FinancialRecord {
  static async create(recordData) {
    const { user_id, amount, type, category, date, description } = recordData;
    
    const result = await run(
      `INSERT INTO financial_records (user_id, amount, type, category, date, description) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [user_id, amount, type, category, date, description]
    );
    
    return await this.findById(result.id);
  }
  
  static async findById(id, userId = null) {
    let sql = 'SELECT * FROM financial_records WHERE id = ?';
    const params = [id];
    
    if (userId) {
      sql += ' AND user_id = ?';
      params.push(userId);
    }
    
    return await get(sql, params);
  }
  
  static async findAll(userId, filters = {}) {
    let sql = 'SELECT * FROM financial_records WHERE user_id = ?';
    const params = [userId];
    
    if (filters.type) {
      sql += ' AND type = ?';
      params.push(filters.type);
    }
    
    if (filters.category) {
      sql += ' AND category = ?';
      params.push(filters.category);
    }
    
    if (filters.startDate) {
      sql += ' AND date >= ?';
      params.push(filters.startDate);
    }
    
    if (filters.endDate) {
      sql += ' AND date <= ?';
      params.push(filters.endDate);
    }
    
    const limit = filters.limit || 50;
    const offset = filters.offset || 0;
    sql += ' ORDER BY date DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);
    
    return await query(sql, params);
  }
  
  static async update(id, updates, userId = null) {
    const allowedUpdates = ['amount', 'type', 'category', 'date', 'description'];
    const setClauses = [];
    const params = [];
    
    for (const [key, value] of Object.entries(updates)) {
      if (allowedUpdates.includes(key) && value !== undefined) {
        setClauses.push(`${key} = ?`);
        params.push(value);
      }
    }
    
    if (setClauses.length === 0) return null;
    
    params.push(id);
    let sql = `UPDATE financial_records 
               SET ${setClauses.join(', ')}, updated_at = CURRENT_TIMESTAMP 
               WHERE id = ?`;
    
    if (userId) {
      sql += ' AND user_id = ?';
      params.push(userId);
    }
    
    await run(sql, params);
    return await this.findById(id);
  }
  
  static async delete(id, userId = null) {
    let sql = 'DELETE FROM financial_records WHERE id = ?';
    const params = [id];
    
    if (userId) {
      sql += ' AND user_id = ?';
      params.push(userId);
    }
    
    const result = await run(sql, params);
    return result.changes > 0;
  }
}

module.exports = FinancialRecord;