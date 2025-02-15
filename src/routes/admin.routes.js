const express = require('express');
const { body } = require('express-validator');
const adminController = require('../controllers/admin.controller');
const { auth, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

// Validation middleware
const updateUserValidation = [
  body('role')
    .optional()
    .isIn(['doctor', 'nurse', 'clerk', 'admin'])
    .withMessage('Invalid role'),
  body('isEmailVerified')
    .optional()
    .isBoolean()
    .withMessage('isEmailVerified must be a boolean'),
  body('active')
    .optional()
    .isBoolean()
    .withMessage('active must be a boolean'),
  body('firstName')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('First name cannot be empty'),
  body('lastName')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Last name cannot be empty'),
  body('department')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Department cannot be empty')
];

// All routes require authentication and admin role
router.use(auth, authorize('admin'));

// Admin routes
router.get('/users', adminController.getAllUsers);
router.get('/users/:id', adminController.getUserById);
router.put('/users/:id', updateUserValidation, adminController.updateUser);
router.delete('/users/:id', adminController.deleteUser);
router.get('/stats', adminController.getSystemStats);

module.exports = router;
