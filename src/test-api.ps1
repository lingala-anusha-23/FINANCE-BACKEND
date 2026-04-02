### Health Check
GET http://localhost:3001/health

### Login as Admin
POST http://localhost:3001/api/auth/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "admin123"
}

### Get Dashboard Summary
GET http://localhost:3001/api/dashboard/summary
Authorization: Bearer {{token}}

### Get All Records
GET http://localhost:3001/api/records
Authorization: Bearer {{token}}

### Create New Record
POST http://localhost:3001/api/records
Content-Type: application/json
Authorization: Bearer {{token}}

{
  "amount": 500,
  "type": "income",
  "category": "Freelance",
  "date": "2024-04-02",
  "description": "Project payment"
}

### Create Expense Record
POST http://localhost:3001/api/records
Content-Type: application/json
Authorization: Bearer {{token}}

{
  "amount": 75,
  "type": "expense",
  "category": "Food",
  "date": "2024-04-02",
  "description": "Lunch"
}