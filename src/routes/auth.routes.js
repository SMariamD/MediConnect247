const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/auth.controller');
const { auth } = require('../middleware/auth.middleware');
const {
  registerValidation,
  loginValidation,
  resetPasswordRequestValidation,
  resetPasswordValidation,
  changePasswordValidation
} = require('../validations/auth.validation');

const router = express.Router();

// Routes
router.post('/register', registerValidation, authController.register);
router.post('/login', loginValidation, authController.login);
router.get('/me', auth, authController.getCurrentUser);
router.post('/logout', auth, authController.logout);

// Email verification routes
router.get('/verify-email/:token', authController.verifyEmail);
router.post('/resend-verification', body('email').isEmail().withMessage('Please enter a valid email'), authController.resendVerificationEmail);

// Password change route
router.post('/change-password', auth, changePasswordValidation, authController.changePassword);

// Password reset routes
router.post('/forgot-password', resetPasswordRequestValidation, authController.forgotPassword);
router.post('/reset-password', resetPasswordValidation, authController.resetPassword);
router.get('/reset-password/:token', authController.verifyResetToken);

module.exports = router;
