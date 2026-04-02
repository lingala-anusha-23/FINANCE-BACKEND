const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, '../finance.db');
const db = new sqlite3.Database(dbPath);

// Initialize database tables
db.serialize(() => {
  // Users table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('viewer', 'analyst', 'admin')),
      status TEXT DEFAULT 'active' CHECK(status IN ('active', 'inactive')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Financial records table
  db.run(`
    CREATE TABLE IF NOT EXISTS financial_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      amount DECIMAL(15,2) NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
      category TEXT NOT NULL,
      date DATE NOT NULL,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Create indexes
  db.run(`CREATE INDEX IF NOT EXISTS idx_financial_records_user_id ON financial_records(user_id)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_financial_records_date ON financial_records(date)`);

  // Insert sample data if users table is empty
  db.get("SELECT COUNT(*) as count FROM users", async (err, row) => {
    if (err) {
      console.error('Error checking users:', err);
      return;
    }
    
    if (row.count === 0) {
      // Create sample users with hashed passwords
      const adminHash = await bcrypt.hash('admin123', 10);
      const analystHash = await bcrypt.hash('analyst123', 10);
      const viewerHash = await bcrypt.hash('viewer123', 10);
      
      db.run(`INSERT INTO users (email, password_hash, full_name, role, status) VALUES 
        ('admin@example.com', ?, 'Admin User', 'admin', 'active'),
        ('analyst@example.com', ?, 'Analyst User', 'analyst', 'active'),
        ('viewer@example.com', ?, 'Viewer User', 'viewer', 'active')`,
        [adminHash, analystHash, viewerHash],
        (err) => {
          if (err) {
            console.error('Error inserting sample users:', err);
          } else {
            console.log('Sample users created successfully');
            
            // Insert sample financial records
            db.run(`INSERT INTO financial_records (user_id, amount, type, category, date, description) VALUES
              (1, 5000.00, 'income', 'Salary', '2024-01-15', 'Monthly salary'),
              (1, 200.00, 'expense', 'Food', '2024-01-16', 'Groceries'),
              (1, 1500.00, 'expense', 'Rent', '2024-01-01', 'Monthly rent'),
              (2, 3000.00, 'income', 'Freelance', '2024-01-20', 'Web development project'),
              (2, 100.00, 'expense', 'Transport', '2024-01-18', 'Uber rides')`);
          }
        }
      );
    }
  });
});

// Promisify database operations
const query = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

const get = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

const run = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  });
};

module.exports = { query, get, run, db };