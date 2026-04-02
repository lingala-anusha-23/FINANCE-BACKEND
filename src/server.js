const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors());

// Create in-memory database
const db = new sqlite3.Database(':memory:');

// Initialize database with tables and sample data
db.serialize(() => {
  // Create users table
  db.run(`CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('viewer', 'analyst', 'admin')),
    status TEXT DEFAULT 'active' CHECK(status IN ('active', 'inactive'))
  )`);
  
  // Create financial records table
  db.run(`CREATE TABLE financial_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
    category TEXT NOT NULL,
    date DATE NOT NULL,
    description TEXT,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
  )`);
  
  // Create sample users with hashed passwords
  const adminHash = bcrypt.hashSync('admin123', 10);
  const analystHash = bcrypt.hashSync('analyst123', 10);
  const viewerHash = bcrypt.hashSync('viewer123', 10);
  
  db.run(`INSERT INTO users (email, password_hash, full_name, role, status) VALUES 
    ('admin@example.com', ?, 'Admin User', 'admin', 'active'),
    ('analyst@example.com', ?, 'Analyst User', 'analyst', 'active'),
    ('viewer@example.com', ?, 'Viewer User', 'viewer', 'active')`,
    [adminHash, analystHash, viewerHash]);
  
  // Create sample financial records
  db.run(`INSERT INTO financial_records (user_id, amount, type, category, date, description) VALUES
    (1, 5000.00, 'income', 'Salary', '2024-01-15', 'Monthly salary'),
    (1, 200.00, 'expense', 'Food', '2024-01-16', 'Groceries'),
    (1, 1500.00, 'expense', 'Rent', '2024-01-01', 'Monthly rent'),
    (2, 3000.00, 'income', 'Freelance', '2024-01-20', 'Web development project'),
    (2, 100.00, 'expense', 'Transport', '2024-01-18', 'Uber rides'),
    (1, 750.00, 'income', 'Bonus', '2024-02-01', 'Performance bonus'),
    (2, 50.00, 'expense', 'Food', '2024-02-05', 'Restaurant dinner')`);
});

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }
  
  jwt.verify(token, process.env.JWT_SECRET || 'secret', (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Role-based authorization middleware
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
};

// ==================== HEALTH CHECK ====================
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// ==================== AUTHENTICATION ENDPOINTS ====================
app.post('/api/auth/register', async (req, res) => {
  const { email, password, full_name, role = 'viewer' } = req.body;
  
  if (!email || !password || !full_name) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  try {
    const password_hash = bcrypt.hashSync(password, 10);
    
    db.run(`INSERT INTO users (email, password_hash, full_name, role, status) 
            VALUES (?, ?, ?, ?, 'active')`,
            [email, password_hash, full_name, role],
            function(err) {
      if (err) {
        if (err.message.includes('UNIQUE')) {
          return res.status(409).json({ error: 'Email already exists' });
        }
        return res.status(500).json({ error: 'Registration failed' });
      }
      
      const token = jwt.sign(
        { id: this.lastID, email, role },
        process.env.JWT_SECRET || 'secret',
        { expiresIn: '7d' }
      );
      
      res.status(201).json({
        message: 'User registered successfully',
        token,
        user: { id: this.lastID, email, full_name, role }
      });
    });
  } catch (error) {
    res.status(500).json({ error: 'Registration failed' });
  }
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }
  
  db.get('SELECT * FROM users WHERE email = ?', [email], (err, user) => {
    if (err || !user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    if (user.status !== 'active') {
      return res.status(403).json({ error: 'Account is inactive' });
    }
    
    const validPassword = bcrypt.compareSync(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '7d' }
    );
    
    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
        status: user.status
      }
    });
  });
});

// ==================== FINANCIAL RECORDS ENDPOINTS ====================
app.get('/api/records', authenticateToken, (req, res) => {
  let sql = 'SELECT * FROM financial_records WHERE user_id = ?';
  const params = [req.user.id];
  
  if (req.query.type) {
    sql += ' AND type = ?';
    params.push(req.query.type);
  }
  if (req.query.category) {
    sql += ' AND category = ?';
    params.push(req.query.category);
  }
  if (req.query.startDate) {
    sql += ' AND date >= ?';
    params.push(req.query.startDate);
  }
  if (req.query.endDate) {
    sql += ' AND date <= ?';
    params.push(req.query.endDate);
  }
  
  const limit = parseInt(req.query.limit) || 50;
  const offset = parseInt(req.query.offset) || 0;
  sql += ' ORDER BY date DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);
  
  db.all(sql, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch records' });
    }
    res.json(rows);
  });
});

app.get('/api/records/:id', authenticateToken, (req, res) => {
  db.get('SELECT * FROM financial_records WHERE id = ? AND user_id = ?',
    [req.params.id, req.user.id],
    (err, row) => {
      if (err || !row) {
        return res.status(404).json({ error: 'Record not found' });
      }
      res.json(row);
    });
});

app.post('/api/records', authenticateToken, authorize('analyst', 'admin'), (req, res) => {
  const { amount, type, category, date, description } = req.body;
  
  if (!amount || !type || !category || !date) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  if (amount <= 0) {
    return res.status(400).json({ error: 'Amount must be greater than 0' });
  }
  
  if (!['income', 'expense'].includes(type)) {
    return res.status(400).json({ error: 'Type must be income or expense' });
  }
  
  db.run(`INSERT INTO financial_records (user_id, amount, type, category, date, description)
          VALUES (?, ?, ?, ?, ?, ?)`,
          [req.user.id, amount, type, category, date, description || ''],
          function(err) {
    if (err) {
      return res.status(500).json({ error: 'Failed to create record' });
    }
    
    db.get('SELECT * FROM financial_records WHERE id = ?', [this.lastID], (err, row) => {
      res.status(201).json(row);
    });
  });
});

app.put('/api/records/:id', authenticateToken, authorize('analyst', 'admin'), (req, res) => {
  const { amount, type, category, date, description } = req.body;
  const updates = [];
  const params = [];
  
  if (amount !== undefined) {
    updates.push('amount = ?');
    params.push(amount);
  }
  if (type !== undefined) {
    updates.push('type = ?');
    params.push(type);
  }
  if (category !== undefined) {
    updates.push('category = ?');
    params.push(category);
  }
  if (date !== undefined) {
    updates.push('date = ?');
    params.push(date);
  }
  if (description !== undefined) {
    updates.push('description = ?');
    params.push(description);
  }
  
  if (updates.length === 0) {
    return res.status(400).json({ error: 'No fields to update' });
  }
  
  params.push(req.params.id, req.user.id);
  
  db.run(`UPDATE financial_records 
          SET ${updates.join(', ')} 
          WHERE id = ? AND user_id = ?`,
          params,
          function(err) {
    if (err || this.changes === 0) {
      return res.status(404).json({ error: 'Record not found or unauthorized' });
    }
    
    db.get('SELECT * FROM financial_records WHERE id = ?', [req.params.id], (err, row) => {
      res.json(row);
    });
  });
});

app.delete('/api/records/:id', authenticateToken, authorize('analyst', 'admin'), (req, res) => {
  db.run('DELETE FROM financial_records WHERE id = ? AND user_id = ?',
    [req.params.id, req.user.id],
    function(err) {
      if (err || this.changes === 0) {
        return res.status(404).json({ error: 'Record not found or unauthorized' });
      }
      res.json({ message: 'Record deleted successfully' });
    });
});

// ==================== DASHBOARD ENDPOINTS ====================
app.get('/api/dashboard/summary', authenticateToken, (req, res) => {
  let sql = `SELECT 
    COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as total_income,
    COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as total_expenses,
    COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE -amount END), 0) as net_balance
    FROM financial_records WHERE user_id = ?`;
  const params = [req.user.id];
  
  if (req.query.startDate) {
    sql += ' AND date >= ?';
    params.push(req.query.startDate);
  }
  if (req.query.endDate) {
    sql += ' AND date <= ?';
    params.push(req.query.endDate);
  }
  
  db.get(sql, params, (err, row) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch summary' });
    }
    res.json(row);
  });
});

app.get('/api/dashboard/categories', authenticateToken, (req, res) => {
  const { type, startDate, endDate } = req.query;
  
  if (!type || !['income', 'expense'].includes(type)) {
    return res.status(400).json({ error: 'Valid type (income/expense) is required' });
  }
  
  let sql = `SELECT category, SUM(amount) as total
             FROM financial_records 
             WHERE user_id = ? AND type = ?`;
  const params = [req.user.id, type];
  
  if (startDate) {
    sql += ' AND date >= ?';
    params.push(startDate);
  }
  if (endDate) {
    sql += ' AND date <= ?';
    params.push(endDate);
  }
  
  sql += ' GROUP BY category ORDER BY total DESC';
  
  db.all(sql, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch categories' });
    }
    res.json(rows);
  });
});

app.get('/api/dashboard/trends', authenticateToken, (req, res) => {
  const year = req.query.year || new Date().getFullYear();
  
  db.all(`SELECT strftime('%m', date) as month, type, SUM(amount) as total
          FROM financial_records 
          WHERE user_id = ? AND strftime('%Y', date) = ?
          GROUP BY strftime('%m', date), type
          ORDER BY month`,
          [req.user.id, year.toString()],
          (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch trends' });
    }
    
    const trends = {};
    rows.forEach(row => {
      const month = parseInt(row.month);
      if (!trends[month]) {
        trends[month] = { income: 0, expense: 0 };
      }
      trends[month][row.type] = parseFloat(row.total);
    });
    res.json(trends);
  });
});

app.get('/api/dashboard/recent', authenticateToken, (req, res) => {
  const limit = parseInt(req.query.limit) || 10;
  
  db.all(`SELECT id, amount, type, category, date, description, created_at
          FROM financial_records 
          WHERE user_id = ?
          ORDER BY date DESC, created_at DESC
          LIMIT ?`,
          [req.user.id, limit],
          (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch recent activity' });
    }
    res.json(rows);
  });
});

app.get('/api/dashboard/complete', authenticateToken, async (req, res) => {
  const { startDate, endDate, year } = req.query;
  
  try {
    const summary = await new Promise((resolve) => {
      let sql = `SELECT 
        COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as total_income,
        COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as total_expenses,
        COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE -amount END), 0) as net_balance
        FROM financial_records WHERE user_id = ?`;
      const params = [req.user.id];
      if (startDate) params.push(startDate);
      if (endDate) params.push(endDate);
      db.get(sql, params, (err, row) => resolve(row));
    });
    
    const recentActivity = await new Promise((resolve) => {
      db.all(`SELECT id, amount, type, category, date, description
              FROM financial_records WHERE user_id = ?
              ORDER BY date DESC LIMIT 10`,
              [req.user.id], (err, rows) => resolve(rows));
    });
    
    res.json({ summary, recentActivity });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

// ==================== USER MANAGEMENT (ADMIN ONLY) ====================
app.get('/api/users', authenticateToken, authorize('admin'), (req, res) => {
  db.all('SELECT id, email, full_name, role, status, created_at FROM users', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch users' });
    }
    res.json(rows);
  });
});

app.get('/api/users/:id', authenticateToken, authorize('admin'), (req, res) => {
  db.get('SELECT id, email, full_name, role, status, created_at FROM users WHERE id = ?',
    [req.params.id],
    (err, row) => {
      if (err || !row) {
        return res.status(404).json({ error: 'User not found' });
      }
      res.json(row);
    });
});

app.put('/api/users/:id', authenticateToken, authorize('admin'), (req, res) => {
  const { full_name, role, status } = req.body;
  const updates = [];
  const params = [];
  
  if (full_name) {
    updates.push('full_name = ?');
    params.push(full_name);
  }
  if (role) {
    updates.push('role = ?');
    params.push(role);
  }
  if (status) {
    updates.push('status = ?');
    params.push(status);
  }
  
  if (updates.length === 0) {
    return res.status(400).json({ error: 'No fields to update' });
  }
  
  params.push(req.params.id);
  
  db.run(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, params, function(err) {
    if (err || this.changes === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    db.get('SELECT id, email, full_name, role, status FROM users WHERE id = ?',
      [req.params.id], (err, row) => {
        res.json(row);
      });
  });
});

app.delete('/api/users/:id', authenticateToken, authorize('admin'), (req, res) => {
  db.run('DELETE FROM users WHERE id = ?', [req.params.id], function(err) {
    if (err || this.changes === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ message: 'User deleted successfully' });
  });
});

// ==================== START SERVER ====================
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`\n========================================`);
  console.log(`🚀 Finance Backend Server Running!`);
  console.log(`========================================`);
  console.log(`📡 Server URL: http://localhost:${PORT}`);
  console.log(`❤️  Health Check: http://localhost:${PORT}/health`);
  console.log(`\n📋 Test Credentials:`);
  console.log(`   Admin:    admin@example.com / admin123`);
  console.log(`   Analyst:  analyst@example.com / analyst123`);
  console.log(`   Viewer:   viewer@example.com / viewer123`);
  console.log(`========================================\n`);
});