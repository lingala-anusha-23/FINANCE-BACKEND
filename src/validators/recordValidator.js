const { body } = require('express-validator');

const createRecordValidator = [
    body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
    body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense'),
    body('category').notEmpty().withMessage('Category is required'),
    body('date').isISO8601().withMessage('Valid date is required'),
    body('description').optional().isString()
];

const updateRecordValidator = [
    body('amount').optional().isFloat({ min: 0.01 }),
    body('type').optional().isIn(['income', 'expense']),
    body('category').optional().notEmpty(),
    body('date').optional().isISO8601(),
    body('description').optional().isString()
];

module.exports = { createRecordValidator, updateRecordValidator };