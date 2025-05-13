const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { auth, authorize } = require('../middlewares/authMiddleware');
const { validateRegisterInput, validateLoginInput } = require('../middlewares/validationMiddleware');

// Public routes
router.post('/register', validateRegisterInput, authController.register);
router.post('/login', validateLoginInput, authController.login);

// Protected routes
router.get('/me', auth, authController.getCurrentUser);
router.get('/verify', auth, authController.verifyToken);

// Admin-only routes - for user management
router.post('/admin/register', 
  auth, 
  authorize('admin'), 
  validateRegisterInput, 
  authController.register
);

module.exports = router;
