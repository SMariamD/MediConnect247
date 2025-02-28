const { body } = require('express-validator');

// Validation for creating a treatment
const validateTreatmentCreate = [
  body('patientId')
    .notEmpty()
    .withMessage('Patient ID is required'),
  
  body('diagnosis.primary')
    .notEmpty()
    .withMessage('Primary diagnosis is required'),
  
  body('treatmentPlan')
    .notEmpty()
    .withMessage('Treatment plan is required'),
  
  body('department')
    .notEmpty()
    .withMessage('Department is required')
    .isIn(['Medicine', 'Surgery', 'Orthopedics', 'Pediatrics', 'ENT', 'Ophthalmology', 'Gynecology', 'Dermatology', 'Oncology', 'A&E', 'OPD', 'General'])
    .withMessage('Invalid department specified')
];

// Validation for adding vital signs
const validateVitalSigns = [
  body('temperature')
    .notEmpty()
    .withMessage('Temperature is required')
    .isFloat({ min: 35, max: 42 })
    .withMessage('Temperature must be between 35 and 42 degrees Celsius'),
  
  body('bloodPressureSystolic')
    .notEmpty()
    .withMessage('Systolic blood pressure is required')
    .isInt({ min: 70, max: 250 })
    .withMessage('Systolic blood pressure must be between 70 and 250 mmHg'),
  
  body('bloodPressureDiastolic')
    .notEmpty()
    .withMessage('Diastolic blood pressure is required')
    .isInt({ min: 40, max: 150 })
    .withMessage('Diastolic blood pressure must be between 40 and 150 mmHg'),
  
  body('pulseRate')
    .notEmpty()
    .withMessage('Pulse rate is required')
    .isInt({ min: 40, max: 200 })
    .withMessage('Pulse rate must be between 40 and 200 beats per minute')
];

// Validation for adding medication
const validateMedication = [
  body('name')
    .notEmpty()
    .withMessage('Medication name is required'),
  
  body('dosage')
    .notEmpty()
    .withMessage('Dosage is required'),
  
  body('route')
    .notEmpty()
    .withMessage('Route is required')
    .isIn(['Oral', 'Intravenous', 'Intramuscular', 'Subcutaneous', 'Topical', 'Inhalation', 'Other'])
    .withMessage('Invalid route specified'),
  
  body('frequency')
    .notEmpty()
    .withMessage('Frequency is required'),
  
  body('startDate')
    .notEmpty()
    .withMessage('Start date is required')
    .isISO8601()
    .withMessage('Start date must be a valid date')
];

// Validation for adding treatment notes
const validateTreatmentNote = [
  body('content')
    .notEmpty()
    .withMessage('Note content is required'),
  
  body('noteType')
    .notEmpty()
    .withMessage('Note type is required')
    .isIn(['Doctor', 'Nurse', 'Paramedic'])
    .withMessage('Invalid note type specified')
];

// Validation for creating a referral
const validateReferralCreate = [
  body('patientId')
    .notEmpty()
    .withMessage('Patient ID is required'),
  
  body('toService')
    .notEmpty()
    .withMessage('Service is required')
    .isIn(['Radiology', 'Pathology', 'Physiotherapy', 'Blood Bank', 'Operation Theatre', 'ICU', 'CCU', 'Ward', 'Other'])
    .withMessage('Invalid service specified'),
  
  body('toDepartment')
    .notEmpty()
    .withMessage('Department is required'),
  
  body('reasonForReferral')
    .notEmpty()
    .withMessage('Reason for referral is required'),
  
  body('clinicalInformation')
    .notEmpty()
    .withMessage('Clinical information is required'),
  
  body('urgency')
    .notEmpty()
    .withMessage('Urgency is required')
    .isIn(['Routine', 'Urgent', 'Emergency'])
    .withMessage('Invalid urgency specified')
];

// Validation for updating a referral status
const validateReferralStatusUpdate = [
  body('status')
    .notEmpty()
    .withMessage('Status is required')
    .isIn(['Pending', 'Accepted', 'Completed', 'Rejected', 'Cancelled'])
    .withMessage('Invalid status specified')
];

module.exports = {
  validateTreatmentCreate,
  validateVitalSigns,
  validateMedication,
  validateTreatmentNote,
  validateReferralCreate,
  validateReferralStatusUpdate
};
