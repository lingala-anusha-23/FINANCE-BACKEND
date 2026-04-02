const express = require('express');
const AuthController = require('../controllers/authControllers');
const { authMiddleware } = require('../middleware/auth');
const { registerValidator, loginValidator } = require('../validators/authValidator');

const router = express.Router();

router.post('/register', registerValidator, AuthController.register);
router.post('/login', loginValidator, AuthController.login);
router.get('/profile', authMiddleware, AuthController.getProfile);

module.exports = router;