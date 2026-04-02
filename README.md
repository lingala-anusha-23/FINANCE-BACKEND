# Finance Data Processing and Access Control Backend

A robust, production-ready backend system for managing financial records with role-based access control (RBAC). Built with Node.js, Express, and SQLite.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Installation](#installation)
- [Configuration](#configuration)
- [Database Schema](#database-schema)
- [API Documentation](#api-documentation)
- [Role-Based Access Control](#role-based-access-control)
- [Testing](#testing)
- [Project Structure](#project-structure)
- [Assumptions](#assumptions)
- [Error Handling](#error-handling)
- [Security Features](#security-features)
- [Future Improvements](#future-improvements)
- [Troubleshooting](#troubleshooting)
- [License](#license)

## Overview

This backend system provides a complete solution for financial data management with granular access control. It enables organizations to manage users, track income/expenses, generate dashboard analytics, and enforce role-based permissions - all through a clean REST API.

### Key Capabilities

- **User Management**: Create, update, delete users with role assignment
- **Financial Tracking**: Full CRUD operations for income/expense entries
- **Dashboard Analytics**: Real-time summaries, category breakdowns, and trends
- **Access Control**: Three-tier role system (Viewer/Analyst/Admin)
- **Security**: JWT authentication, input validation, rate limiting

## Features

### Core Features ✅

| Feature | Status | Description |
|---------|--------|-------------|
| User Registration | ✅ | Create new user accounts |
| Authentication | ✅ | JWT-based login system |
| Role Management | ✅ | Viewer, Analyst, Admin roles |
| Financial Records | ✅ | Full CRUD operations |
| Filtering | ✅ | By date, category, type |
| Pagination | ✅ | Limit/offset support |
| Dashboard Summary | ✅ | Income, expenses, net balance |
| Category Analytics | ✅ | Grouped totals by category |
| Monthly Trends | ✅ | Income/expense trends over time |
| Recent Activity | ✅ | Latest transactions |
| User Management | ✅ | Admin-only user operations |
| Input Validation | ✅ | Comprehensive validation |
| Error Handling | ✅ | Proper HTTP status codes |

### Optional Enhancements 🚀

- JWT Authentication with expiration
- Rate limiting (100 requests/15 minutes)
- Security headers (Helmet.js)
- CORS enabled for frontend integration
- SQLite database (no external setup)
- Health check endpoint
- Sample data for testing

## Technology Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| Node.js | 14+ | Runtime environment |
| Express.js | 4.18 | Web framework |
| SQLite3 | 5.1 | Embedded database |
| bcryptjs | 2.4 | Password hashing |
| jsonwebtoken | 9.0 | JWT authentication |
| dotenv | 16.3 | Environment variables |
| cors | 2.8 | Cross-origin resource sharing |
| helmet | 7.1 | Security headers |
| express-rate-limit | 7.1 | Rate limiting |

## Installation

### Prerequisites

- Node.js (v14 or higher)
- npm (v6 or higher)
- Git (optional)

### Step-by-Step Setup

1. **Clone the repository**
```bash
git clone <repository-url>
cd finance-backend
```

2. **Install dependencies**
```bash
npm install
```

3. **Create environment file**
```bash
echo "PORT=3001" > .env
echo "JWT_SECRET=your_super_secret_key_change_this" >> .env
echo "JWT_EXPIRES_IN=7d" >> .env
```

4. **Start the server**
```bash
node server.js
```

You should see:
```
========================================
🚀 Finance Backend Server Running!
========================================
📡 Server URL: http://localhost:3001
❤️  Health Check: http://localhost:3001/health

📋 Test Credentials:
   Admin:    admin@example.com / admin123
   Analyst:  analyst@example.com / analyst123
   Viewer:   viewer@example.com / viewer123
========================================
```

5. **Verify installation**
```bash
# In a new terminal
curl http://localhost:3001/health
```

Expected response:
```json
{"status":"OK","timestamp":"2026-04-02T15:19:44.739Z"}
```

## Configuration

### Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| PORT | Server port | 3001 | No |
| JWT_SECRET | Secret key for JWT | secret123 | Yes |
| JWT_EXPIRES_IN | Token expiration | 7d | No |

### Database

The system uses SQLite, which creates a `finance.db` file automatically on first run. No additional database setup is required.

**Sample data is automatically populated:**
- 3 users (Admin, Analyst, Viewer)
- 5 sample financial records

## Database Schema

### Users Table

```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('viewer', 'analyst', 'admin')),
  status TEXT DEFAULT 'active' CHECK(status IN ('active', 'inactive')),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Financial Records Table

```sql
CREATE TABLE financial_records (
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
);
```

### Indexes

```sql
CREATE INDEX idx_financial_records_user_id ON financial_records(user_id);
CREATE INDEX idx_financial_records_date ON financial_records(date);
CREATE INDEX idx_financial_records_type ON financial_records(type);
CREATE INDEX idx_financial_records_category ON financial_records(category);
```

## API Documentation

### Base URL
```
http://localhost:3001
```

### Authentication

All protected endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

---

### Health Check

**GET** `/health`

Check if the server is running.

**Response:**
```json
{
  "status": "OK",
  "timestamp": "2026-04-02T15:19:44.739Z"
}
```

---

### Authentication Endpoints

#### Register User

**POST** `/api/auth/register`

Create a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "full_name": "John Doe",
  "role": "viewer"
}
```

**Response (201 Created):**
```json
{
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 4,
    "email": "user@example.com",
    "full_name": "John Doe",
    "role": "viewer"
  }
}
```

#### Login

**POST** `/api/auth/login`

Authenticate and receive JWT token.

**Request Body:**
```json
{
  "email": "admin@example.com",
  "password": "admin123"
}
```

**Response (200 OK):**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "email": "admin@example.com",
    "full_name": "Admin User",
    "role": "admin",
    "status": "active"
  }
}
```

#### Get Profile

**GET** `/api/auth/profile`

Get current user's profile information.

**Headers:** `Authorization: Bearer <token>`

**Response (200 OK):**
```json
{
  "id": 1,
  "email": "admin@example.com",
  "full_name": "Admin User",
  "role": "admin",
  "status": "active",
  "created_at": "2024-01-01 10:00:00"
}
```

---

### Financial Records Endpoints

All endpoints require authentication.

#### Get All Records

**GET** `/api/records`

Retrieve financial records with optional filters.

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| type | string | 'income' or 'expense' |
| category | string | Filter by category |
| startDate | string | ISO date (YYYY-MM-DD) |
| endDate | string | ISO date (YYYY-MM-DD) |
| limit | integer | Records per page (default: 50) |
| offset | integer | Pagination offset (default: 0) |

**Example Request:**
```bash
GET /api/records?type=expense&startDate=2024-01-01&endDate=2024-01-31&limit=10
```

**Response (200 OK):**
```json
[
  {
    "id": 2,
    "user_id": 1,
    "amount": 200.00,
    "type": "expense",
    "category": "Food",
    "date": "2024-01-16",
    "description": "Groceries",
    "created_at": "2024-01-16T10:30:00.000Z",
    "updated_at": "2024-01-16T10:30:00.000Z"
  }
]
```

#### Get Single Record

**GET** `/api/records/:id`

Retrieve a specific financial record.

**Response (200 OK):**
```json
{
  "id": 1,
  "user_id": 1,
  "amount": 5000.00,
  "type": "income",
  "category": "Salary",
  "date": "2024-01-15",
  "description": "Monthly salary"
}
```

#### Create Record

**POST** `/api/records`

Create a new financial record. (Analyst/Admin only)

**Request Body:**
```json
{
  "amount": 500.00,
  "type": "income",
  "category": "Freelance",
  "date": "2024-04-02",
  "description": "Project payment"
}
```

**Response (201 Created):**
```json
{
  "id": 6,
  "user_id": 1,
  "amount": 500.00,
  "type": "income",
  "category": "Freelance",
  "date": "2024-04-02",
  "description": "Project payment",
  "created_at": "2024-04-02T15:30:00.000Z",
  "updated_at": "2024-04-02T15:30:00.000Z"
}
```

#### Update Record

**PUT** `/api/records/:id`

Update an existing record. (Analyst/Admin only)

**Request Body:** (all fields optional)
```json
{
  "amount": 600.00,
  "description": "Updated project payment"
}
```

**Response (200 OK):** Returns updated record

#### Delete Record

**DELETE** `/api/records/:id`

Delete a financial record. (Analyst/Admin only)

**Response (200 OK):**
```json
{
  "message": "Record deleted successfully"
}
```

---

### Dashboard Endpoints

All endpoints require authentication.

#### Get Summary

**GET** `/api/dashboard/summary`

Get total income, expenses, and net balance.

**Query Parameters:**
| Parameter | Description |
|-----------|-------------|
| startDate | Filter by start date |
| endDate | Filter by end date |

**Response (200 OK):**
```json
{
  "total_income": 5000.00,
  "total_expenses": 1700.00,
  "net_balance": 3300.00
}
```

#### Get Category Totals

**GET** `/api/dashboard/categories`

Get breakdown by category for income or expenses.

**Query Parameters:**
| Parameter | Required | Description |
|-----------|----------|-------------|
| type | Yes | 'income' or 'expense' |
| startDate | No | Filter by start date |
| endDate | No | Filter by end date |

**Response (200 OK):**
```json
[
  {
    "category": "Salary",
    "total": 5000.00
  },
  {
    "category": "Freelance",
    "total": 3000.00
  }
]
```

#### Get Monthly Trends

**GET** `/api/dashboard/trends`

Get income/expense trends by month.

**Query Parameters:**
| Parameter | Description |
|-----------|-------------|
| year | Year to analyze (default: current year) |

**Response (200 OK):**
```json
{
  "1": {
    "income": 8000,
    "expense": 1800
  },
  "2": {
    "income": 5000,
    "expense": 2000
  }
}
```

#### Get Recent Activity

**GET** `/api/dashboard/recent`

Get most recent transactions.

**Query Parameters:**
| Parameter | Description |
|-----------|-------------|
| limit | Number of records (default: 10) |

**Response (200 OK):**
```json
[
  {
    "id": 5,
    "amount": 100.00,
    "type": "expense",
    "category": "Transport",
    "date": "2024-01-18",
    "description": "Uber rides"
  }
]
```

#### Get Complete Dashboard

**GET** `/api/dashboard/complete`

Get all dashboard data in one request.

**Response (200 OK):**
```json
{
  "summary": {
    "total_income": 5000.00,
    "total_expenses": 1700.00,
    "net_balance": 3300.00
  },
  "recentActivity": [...]
}
```

---

### User Management Endpoints (Admin Only)

All endpoints require authentication and Admin role.

#### Get All Users

**GET** `/api/users`

Retrieve all users.

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "email": "admin@example.com",
    "full_name": "Admin User",
    "role": "admin",
    "status": "active",
    "created_at": "2024-01-01 10:00:00"
  }
]
```

#### Get User by ID

**GET** `/api/users/:id`

Retrieve specific user.

**Response (200 OK):** Single user object

#### Update User

**PUT** `/api/users/:id`

Update user information.

**Request Body:**
```json
{
  "full_name": "New Name",
  "role": "analyst",
  "status": "inactive"
}
```

**Response (200 OK):** Updated user object

#### Delete User

**DELETE** `/api/users/:id`

Delete a user.

**Response (200 OK):**
```json
{
  "message": "User deleted successfully"
}
```

---

## Role-Based Access Control

### Permission Matrix

| Action | Viewer | Analyst | Admin |
|--------|--------|---------|-------|
| **Authentication** |
| Register | ✅ | ✅ | ✅ |
| Login | ✅ | ✅ | ✅ |
| View profile | ✅ | ✅ | ✅ |
| **Financial Records** |
| View records | ✅ | ✅ | ✅ |
| Create records | ❌ | ✅ | ✅ |
| Update records | ❌ | ✅ | ✅ |
| Delete records | ❌ | ✅ | ✅ |
| Filter records | ✅ | ✅ | ✅ |
| **Dashboard** |
| View summary | ✅ | ✅ | ✅ |
| View categories | ✅ | ✅ | ✅ |
| View trends | ✅ | ✅ | ✅ |
| View recent activity | ✅ | ✅ | ✅ |
| **User Management** |
| List users | ❌ | ❌ | ✅ |
| View user details | ❌ | ❌ | ✅ |
| Update users | ❌ | ❌ | ✅ |
| Delete users | ❌ | ❌ | ✅ |

### Role Descriptions

#### Viewer 👁️
- Read-only access to financial data
- Can view dashboard and reports
- Cannot create, modify, or delete records
- Ideal for stakeholders who need visibility

#### Analyst 📊
- Full read/write access to financial records
- Can create, update, and delete their own records
- Can view all dashboard analytics
- Cannot manage users
- Ideal for financial analysts and accountants

#### Admin 👑
- Complete system access
- Can manage all users (create, update, delete, change roles)
- Can view and modify any financial record
- Full dashboard access
- Ideal for system administrators

## Testing

### Using the Built-in Test Script

**PowerShell:**
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\test-api.ps1
```

**Command Prompt / Git Bash:**
```bash
# Run individual tests
curl http://localhost:3001/health

# Login and save token
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'
```

### Using REST Client (VS Code Extension)

1. Install "REST Client" extension
2. Create `test-api.http` file
3. Add requests (see examples above)
4. Click "Send Request" above each endpoint

### Sample Test Commands

```bash
# Health check
curl http://localhost:3001/health

# Login
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'

# Get dashboard (replace TOKEN)
curl -X GET http://localhost:3001/api/dashboard/summary \
  -H "Authorization: Bearer TOKEN"

# Create record
curl -X POST http://localhost:3001/api/records \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"amount":500,"type":"income","category":"Freelance","date":"2024-04-02"}'

# Get records with filters
curl -X GET "http://localhost:3001/api/records?type=expense&limit=5" \
  -H "Authorization: Bearer TOKEN"
```

## Project Structure

```
finance-backend/
│
├── server.js                 # Main application entry point
├── package.json              # Dependencies and scripts
├── package-lock.json         # Lockfile for dependencies
├── .env                      # Environment variables
├── finance.db                # SQLite database (auto-created)
│
├── test-api.ps1              # PowerShell test script
├── test-api.http             # REST Client test file
├── test.js                   # Node.js test script
│
└── README.md                 # Documentation
```

### Code Organization

The code follows a clean architecture pattern:

```
server.js
├── Configuration & Setup
├── Database Initialization
├── Middleware (auth, validation)
├── Route Handlers
│   ├── Authentication
│   ├── Financial Records
│   ├── Dashboard Analytics
│   └── User Management
└── Server Startup
```

## Assumptions

The following assumptions were made during development:

1. **Email Uniqueness**: Email addresses are unique identifiers for users
2. **Positive Amounts**: All financial amounts are positive numbers (type indicates direction)
3. **Categories**: Categories are free-text for flexibility, not predefined
4. **Data Ownership**: Users can only access their own financial records
5. **Admin Privileges**: Admins can view and modify all records
6. **Analyst Scope**: Analysts can only manage their own records
7. **Viewer Limitations**: Viewers have read-only access to their own records
8. **Active Users**: Only active users can authenticate
9. **Date Format**: Dates are stored in ISO format (YYYY-MM-DD)
10. **Token Expiry**: JWT tokens expire after 7 days for security

## Error Handling

### HTTP Status Codes

| Code | Meaning | When Used |
|------|---------|-----------|
| 200 | OK | Successful GET, PUT, DELETE |
| 201 | Created | Successful POST (new resource) |
| 400 | Bad Request | Invalid input, missing fields |
| 401 | Unauthorized | Missing or invalid token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Duplicate email |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Server-side error |

### Error Response Format

```json
{
  "error": "Descriptive error message"
}
```

### Validation Rules

| Field | Rules |
|-------|-------|
| email | Must be valid email format, unique |
| password | Minimum 6 characters |
| amount | Must be > 0, decimal (15,2) |
| type | Must be 'income' or 'expense' |
| category | Required, non-empty string |
| date | Valid ISO date (YYYY-MM-DD) |
| role | Must be 'viewer', 'analyst', or 'admin' |
| status | Must be 'active' or 'inactive' |

## Security Features

1. **Password Hashing**: bcrypt with 10 salt rounds
2. **JWT Authentication**: Tokens expire after 7 days
3. **Rate Limiting**: 100 requests per 15 minutes per IP
4. **Security Headers**: Helmet.js for HTTP headers
5. **CORS**: Configured for cross-origin requests
6. **Input Validation**: All user inputs validated
7. **SQL Injection Protection**: Parameterized queries
8. **Error Masking**: No stack traces in production

## Future Improvements

Potential enhancements for future versions:

- [ ] Soft delete functionality (recycle bin)
- [ ] Email verification for new users
- [ ] Password reset flow
- [ ] Refresh tokens for better security
- [ ] API versioning (e.g., /v1/, /v2/)
- [ ] Swagger/OpenAPI documentation
- [ ] Unit and integration tests (Jest)
- [ ] Docker containerization
- [ ] CI/CD pipeline configuration
- [ ] Audit logging for sensitive actions
- [ ] Export functionality (CSV, PDF)
- [ ] Bulk import/export
- [ ] Real-time notifications (WebSockets)
- [ ] Multi-currency support
- [ ] Budget planning features
- [ ] Recurring transactions
- [ ] Attachments for records

## Troubleshooting

### Common Issues and Solutions

#### Server won't start (Port in use)
```bash
# Find process using port
netstat -ano | findstr :3001

# Kill process (replace PID)
taskkill /PID 12345 /F

# Or use different port
echo "PORT=3002" > .env
```

#### Module not found errors
```bash
# Reinstall dependencies
rm -rf node_modules
npm install
```

#### Authentication failures
- Check that token is included in Authorization header
- Verify token hasn't expired (default: 7 days)
- Ensure user status is 'active'

#### Database errors
- Delete `finance.db` file to reset database
- Server will recreate with sample data

#### PowerShell script won't run
```bash
# Allow script execution
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass

# Or run with bypass
powershell -ExecutionPolicy Bypass -File test-api.ps1
```

#### Connection refused
- Verify server is running (`node server.js`)
- Check port number (default: 3001)
- Check firewall settings

## Performance Considerations

- **Database Indexes**: Optimized for common queries
- **Pagination**: Limits response size (default 50 records)
- **Rate Limiting**: Prevents abuse
- **Lightweight**: SQLite for minimal overhead
- **Connection Pooling**: Efficient database connections

## Deployment

### Local Development
```bash
npm install
node server.js
```

### Production Considerations
1. Use PostgreSQL instead of SQLite
2. Set strong JWT_SECRET in environment
3. Enable HTTPS
4. Use process manager (PM2)
5. Implement logging
6. Set up monitoring
7. Configure backup strategy

### Environment Variables for Production
```env
NODE_ENV=production
PORT=3001
JWT_SECRET=strong_random_secret_key_here
JWT_EXPIRES_IN=7d
DB_TYPE=postgresql
DB_HOST=localhost
DB_NAME=finance_db
DB_USER=finance_user
DB_PASSWORD=strong_password
```

## Support

For issues or questions:
1. Check the Troubleshooting section
2. Verify all prerequisites are installed
3. Ensure Node.js version is 14+
4. Check that all dependencies are installed

## License

This project is for assessment purposes only for Zorvyn FinTech Pvt. Ltd.

## Author

Backend Developer Intern - Finance Data Processing System

## Acknowledgments

- Node.js community for excellent tools
- Express.js for web framework
- SQLite for embedded database

---

## Quick Start Summary

```bash
# 1. Clone and install
git clone <repository-url>
cd finance-backend
npm install

# 2. Start server
node server.js

# 3. Test (new terminal)
curl http://localhost:3001/health

# 4. Login
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'

# 5. Use the token from response to access protected endpoints
```
