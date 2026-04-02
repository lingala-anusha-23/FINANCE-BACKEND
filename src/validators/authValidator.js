const { body } = require('express-validator');

const registerValidator = [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('full_name').notEmpty().withMessage('Full name is required'),
    body('role').optional().isIn(['viewer', 'analyst', 'admin'])
];

const loginValidator = [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty()
];

module.exports = { registerValidator, loginValidator };