const FinancialRecord = require('../models/FinancialRecord');
const { validationResult } = require('express-validator');

class RecordController {
    static async createRecord(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }
            
            const recordData = {
                ...req.body,
                user_id: req.user.id
            };
            
            const record = await FinancialRecord.create(recordData);
            res.status(201).json(record);
        } catch (error) {
            console.error('Create record error:', error);
            res.status(500).json({ error: 'Failed to create record' });
        }
    }
    
    static async getRecords(req, res) {
        try {
            const { type, category, startDate, endDate, limit, offset } = req.query;
            const filters = { type, category, startDate, endDate, limit, offset };
            
            const records = await FinancialRecord.findAll(req.user.id, filters);
            res.json(records);
        } catch (error) {
            console.error('Fetch records error:', error);
            res.status(500).json({ error: 'Failed to fetch records' });
        }
    }
    
    static async getRecordById(req, res) {
        try {
            const record = await FinancialRecord.findById(req.params.id, req.user.id);
            if (!record) {
                return res.status(404).json({ error: 'Record not found' });
            }
            
            res.json(record);
        } catch (error) {
            console.error('Fetch record error:', error);
            res.status(500).json({ error: 'Failed to fetch record' });
        }
    }
    
    static async updateRecord(req, res) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }
            
            const record = await FinancialRecord.update(
                req.params.id, 
                req.body, 
                req.user.role === 'admin' ? null : req.user.id
            );
            
            if (!record) {
                return res.status(404).json({ error: 'Record not found or unauthorized' });
            }
            
            res.json(record);
        } catch (error) {
            console.error('Update record error:', error);
            res.status(500).json({ error: 'Failed to update record' });
        }
    }
    
    static async deleteRecord(req, res) {
        try {
            const record = await FinancialRecord.delete(
                req.params.id, 
                req.user.role === 'admin' ? null : req.user.id
            );
            
            if (!record) {
                return res.status(404).json({ error: 'Record not found or unauthorized' });
            }
            
            res.json({ message: 'Record deleted successfully' });
        } catch (error) {
            console.error('Delete record error:', error);
            res.status(500).json({ error: 'Failed to delete record' });
        }
    }
}

module.exports = RecordController;