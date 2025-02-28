const { body } = require('express-validator');

// Validation for patient registration
const validatePatientRegistration = [
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('First name is required')
    .isLength({ max: 50 })
    .withMessage('First name must not exceed 50 characters'),
  
  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('Last name is required')
    .isLength({ max: 50 })
    .withMessage('Last name must not exceed 50 characters'),
  
  body('dateOfBirth')
    .notEmpty()
    .withMessage('Date of birth is required')
    .isISO8601()
    .withMessage('Date of birth must be a valid date'),
  
  body('gender')
    .isIn(['Male', 'Female', 'Other'])
    .withMessage('Gender must be Male, Female, or Other'),
  
  body('address.street')
    .trim()
    .notEmpty()
    .withMessage('Street address is required'),
  
  body('address.city')
    .trim()
    .notEmpty()
    .withMessage('City is required'),
  
  body('address.state')
    .trim()
    .notEmpty()
    .withMessage('State is required'),
  
  body('address.zipCode')
    .trim()
    .notEmpty()
    .withMessage('Zip code is required'),
  
  body('address.country')
    .trim()
    .notEmpty()
    .withMessage('Country is required'),
  
  body('contactInformation.phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required'),
  
  body('contactInformation.email')
    .optional()
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  
  body('emergencyContacts')
    .isArray()
    .withMessage('Emergency contacts must be an array'),
  
  body('emergencyContacts.*.name')
    .trim()
    .notEmpty()
    .withMessage('Emergency contact name is required'),
  
  body('emergencyContacts.*.relationship')
    .trim()
    .notEmpty()
    .withMessage('Emergency contact relationship is required'),
  
  body('emergencyContacts.*.phone')
    .trim()
    .notEmpty()
    .withMessage('Emergency contact phone is required'),
  
  body('registrationType')
    .isIn(['OPD', 'A&E', 'Ward'])
    .withMessage('Registration type must be OPD, A&E, or Ward'),
  
  body('department')
    .isIn(['Medicine', 'Surgery', 'Orthopedics', 'Pediatrics', 'ENT', 'Ophthalmology', 'Gynecology', 'Dermatology', 'Oncology', 'A&E', 'OPD', 'General'])
    .withMessage('Invalid department specified'),
  
  body('currentComplaint')
    .trim()
    .notEmpty()
    .withMessage('Current complaint is required')
];

// Validation for patient update
const validatePatientUpdate = [
  body('address').optional(),
  body('contactInformation').optional(),
  body('emergencyContacts').optional().isArray(),
  body('allergies').optional().isArray(),
  body('medicalHistory').optional().isArray(),
  body('status')
    .optional()
    .isIn(['Active', 'Discharged', 'Referred', 'Deceased'])
    .withMessage('Status must be Active, Discharged, Referred, or Deceased'),
  body('currentComplaint')
    .optional()
    .trim()
];

module.exports = {
  validatePatientRegistration,
  validatePatientUpdate
};
