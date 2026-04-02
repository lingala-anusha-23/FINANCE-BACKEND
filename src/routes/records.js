const express = require('express');
const RecordController = require('../controllers/recordController');
const { authMiddleware, authorize } = require('../middleware/auth');
const { createRecordValidator, updateRecordValidator } = require('../validators/recordValidator');

const router = express.Router();

router.use(authMiddleware);

// Viewers can only read records
router.get('/', RecordController.getRecords);
router.get('/:id', RecordController.getRecordById);

// Analysts and Admins can create, update, delete
router.post('/', authorize('analyst', 'admin'), createRecordValidator, RecordController.createRecord);
router.put('/:id', authorize('analyst', 'admin'), updateRecordValidator, RecordController.updateRecord);
router.delete('/:id', authorize('analyst', 'admin'), RecordController.deleteRecord);

module.exports = router;