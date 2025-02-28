const { body } = require('express-validator');

// Validation for user registration
const validateRegisterInput = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters')
    .isAlphanumeric()
    .withMessage('Username must only contain letters and numbers'),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/\d/)
    .withMessage('Password must contain at least one number')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter'),
  
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required'),
  
  body('role')
    .isIn(['admin', 'doctor', 'nurse', 'registration_clerk', 'paramedic', 'lab_technician'])
    .withMessage('Invalid role specified'),
  
  body('department')
    .isIn(['Medicine', 'Surgery', 'Orthopedics', 'Pediatrics', 'ENT', 'Ophthalmology', 'Gynecology', 'Dermatology', 'Oncology', 'A&E', 'OPD', 'Radiology', 'Pathology', 'Administration'])
    .withMessage('Invalid department specified')
];

// Validation for user login
const validateLoginInput = [
  body('username')
    .trim()
    .notEmpty()
    .withMessage('Username is required'),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

module.exports = {
  validateRegisterInput,
  validateLoginInput
};
