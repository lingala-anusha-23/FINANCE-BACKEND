const express = require('express');
const UserController = require('../controllers/userController');
const { authMiddleware, authorize } = require('../middleware/auth');

const router = express.Router();

// All user routes require authentication and admin role
router.use(authMiddleware);
router.use(authorize('admin'));

router.get('/', UserController.getAllUsers);
router.get('/:id', UserController.getUserById);
router.put('/:id', UserController.updateUser);
router.delete('/:id', UserController.deleteUser);

module.exports = router;