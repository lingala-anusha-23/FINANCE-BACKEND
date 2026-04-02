const { get, run, query } = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
  static async create(userData) {
    const { email, password, full_name, role = 'viewer' } = userData;
    const password_hash = await bcrypt.hash(password, 10);
    
    const result = await run(
      `INSERT INTO users (email, password_hash, full_name, role, status) 
       VALUES (?, ?, ?, ?, 'active')`,
      [email, password_hash, full_name, role]
    );
    
    return await this.findById(result.id);
  }
  
  static async findByEmail(email) {
    return await get('SELECT * FROM users WHERE email = ?', [email]);
  }
  
  static async findById(id) {
    return await get(
      'SELECT id, email, full_name, role, status, created_at FROM users WHERE id = ?',
      [id]
    );
  }
  
  static async findAll(filters = {}) {
    let sql = 'SELECT id, email, full_name, role, status, created_at FROM users WHERE 1=1';
    const params = [];
    
    if (filters.role) {
      sql += ' AND role = ?';
      params.push(filters.role);
    }
    
    if (filters.status) {
      sql += ' AND status = ?';
      params.push(filters.status);
    }
    
    sql += ' ORDER BY created_at DESC';
    
    return await query(sql, params);
  }
  
  static async update(id, updates) {
    const allowedUpdates = ['full_name', 'role', 'status'];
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
    await run(
      `UPDATE users SET ${setClauses.join(', ')}, updated_at = CURRENT_TIMESTAMP 
       WHERE id = ?`,
      params
    );
    
    return await this.findById(id);
  }
  
  static async delete(id) {
    const result = await run('DELETE FROM users WHERE id = ?', [id]);
    return result.changes > 0;
  }
  
  static async verifyPassword(email, password) {
    const user = await this.findByEmail(email);
    if (!user) return null;
    
    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) return null;
    
    return user;
  }
}

module.exports = User;