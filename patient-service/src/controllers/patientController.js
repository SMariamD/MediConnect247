const { validationResult } = require('express-validator');
const Patient = require('../models/Patient');

// Register a new patient
exports.registerPatient = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Create new patient with data from request body
    // Add the user ID from the authentication middleware as the registeredBy field
    const patientData = {
      ...req.body,
      registeredBy: req.user.userId,
      patientID: generatePatientId()
    };

    const patient = new Patient(patientData);
    
    // Save patient to database
    await patient.save();

    res.status(201).json({
      message: 'Patient registered successfully',
      patient: {
        patientID: patient.patientID,
        firstName: patient.firstName,
        lastName: patient.lastName,
        fullName: patient.fullName,
        age: patient.age,
        dateOfBirth: patient.dateOfBirth,
        gender: patient.gender,
        registrationType: patient.registrationType,
        department: patient.department,
        registrationDate: patient.registrationDate,
        status: patient.status,
        currentComplaint: patient.currentComplaint
      }
    });
  } catch (error) {
    console.error('Patient registration error:', error);
    res.status(500).json({ message: 'Server error during patient registration', error: error.message });
  }
};

// Get all patients (with pagination and filtering)
exports.getAllPatients = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      department, 
      registrationType, 
      status,
      search 
    } = req.query;
    
    // Build query based on filters
    const query = {};
    
    if (department) query.department = department;
    if (registrationType) query.registrationType = registrationType;
    if (status) query.status = status;
    
    // Add search functionality
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { firstName: searchRegex },
        { lastName: searchRegex },
        { patientID: searchRegex },
        { 'contactInformation.phone': searchRegex },
        { 'contactInformation.email': searchRegex }
      ];
    }
    
    // Execute query with pagination
    const patients = await Patient.find(query)
      .sort({ registrationDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();
    
    // Get total documents count
    const count = await Patient.countDocuments(query);
    
    res.json({
      patients,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalPatients: count
    });
  } catch (error) {
    console.error('Error fetching patients:', error);
    res.status(500).json({ message: 'Server error while fetching patients', error: error.message });
  }
};

// Get a single patient by ID
exports.getPatientById = async (req, res) => {
  try {
    const patient = await Patient.findOne({ patientID: req.params.id });
    
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }
    
    res.json(patient);
  } catch (error) {
    console.error('Error fetching patient:', error);
    res.status(500).json({ message: 'Server error while fetching patient', error: error.message });
  }
};

// Update a patient
exports.updatePatient = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    // Find and update patient
    const patient = await Patient.findOne({ patientID: req.params.id });
    
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }
    
    // Update only the fields that are provided in the request body
    const updates = req.body;
    
    // Apply updates to patient
    Object.keys(updates).forEach(key => {
      // For nested objects like address, contactInformation
      if (typeof updates[key] === 'object' && !Array.isArray(updates[key]) && patient[key]) {
        Object.keys(updates[key]).forEach(subKey => {
          patient[key][subKey] = updates[key][subKey];
        });
      } else {
        patient[key] = updates[key];
      }
    });
    
    // Save updated patient
    await patient.save();
    
    res.json({
      message: 'Patient updated successfully',
      patient
    });
  } catch (error) {
    console.error('Error updating patient:', error);
    res.status(500).json({ message: 'Server error while updating patient', error: error.message });
  }
};

// Add medical history to a patient
exports.addMedicalHistory = async (req, res) => {
  try {
    const { condition, diagnosedDate, notes, medication } = req.body;
    
    if (!condition) {
      return res.status(400).json({ message: 'Condition is required for medical history' });
    }
    
    const patient = await Patient.findOne({ patientID: req.params.id });
    
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }
    
    // Add new medical history entry
    patient.medicalHistory.push({
      condition,
      diagnosedDate,
      notes,
      medication
    });
    
    await patient.save();
    
    res.json({
      message: 'Medical history added successfully',
      medicalHistory: patient.medicalHistory
    });
  } catch (error) {
    console.error('Error adding medical history:', error);
    res.status(500).json({ message: 'Server error while adding medical history', error: error.message });
  }
};

// Add allergy to a patient
exports.addAllergy = async (req, res) => {
  try {
    const { allergen, severity, reaction } = req.body;
    
    if (!allergen || !severity) {
      return res.status(400).json({ message: 'Allergen and severity are required' });
    }
    
    const patient = await Patient.findOne({ patientID: req.params.id });
    
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }
    
    // Add new allergy
    patient.allergies.push({
      allergen,
      severity,
      reaction
    });
    
    await patient.save();
    
    res.json({
      message: 'Allergy added successfully',
      allergies: patient.allergies
    });
  } catch (error) {
    console.error('Error adding allergy:', error);
    res.status(500).json({ message: 'Server error while adding allergy', error: error.message });
  }
};

// Generate a unique patient ID (format: PT-YYYY-XXXXX)
function generatePatientId() {
  const year = new Date().getFullYear().toString();
  const randomNum = Math.floor(10000 + Math.random() * 90000); // 5-digit random number
  return `PT-${year}-${randomNum}`;
}
