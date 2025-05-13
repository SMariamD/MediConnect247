const { validationResult } = require('express-validator');
const Treatment = require('../models/Treatment');

// Create a new treatment
exports.createTreatment = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Create treatment data from request body
    const treatmentData = {
      ...req.body,
      assignedDoctor: req.user.userId
    };

    const treatment = new Treatment(treatmentData);
    
    // Save treatment to database
    await treatment.save();

    res.status(201).json({
      message: 'Treatment created successfully',
      treatment: {
        treatmentId: treatment.treatmentId,
        patientId: treatment.patientId,
        diagnosis: treatment.diagnosis,
        treatmentPlan: treatment.treatmentPlan,
        startDate: treatment.startDate,
        status: treatment.status,
        assignedDoctor: treatment.assignedDoctor,
        department: treatment.department
      }
    });
  } catch (error) {
    console.error('Treatment creation error:', error);
    res.status(500).json({ message: 'Server error during treatment creation', error: error.message });
  }
};

// Get all treatments for a patient
exports.getPatientTreatments = async (req, res) => {
  try {
    const { patientId } = req.params;
    
    const treatments = await Treatment.find({ patientId })
      .sort({ createdAt: -1 });
    
    res.json(treatments);
  } catch (error) {
    console.error('Error fetching patient treatments:', error);
    res.status(500).json({ message: 'Server error while fetching treatments', error: error.message });
  }
};

// Get a single treatment by ID
exports.getTreatmentById = async (req, res) => {
  try {
    const treatment = await Treatment.findOne({ treatmentId: req.params.id });
    
    if (!treatment) {
      return res.status(404).json({ message: 'Treatment not found' });
    }
    
    res.json(treatment);
  } catch (error) {
    console.error('Error fetching treatment:', error);
    res.status(500).json({ message: 'Server error while fetching treatment', error: error.message });
  }
};

// Update treatment status
exports.updateTreatmentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!['Active', 'Completed', 'Discontinued'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    
    const treatment = await Treatment.findOne({ treatmentId: req.params.id });
    
    if (!treatment) {
      return res.status(404).json({ message: 'Treatment not found' });
    }
    
    treatment.status = status;
    
    if (status === 'Completed') {
      treatment.endDate = new Date();
    }
    
    await treatment.save();
    
    res.json({
      message: 'Treatment status updated successfully',
      treatment: {
        treatmentId: treatment.treatmentId,
        status: treatment.status,
        endDate: treatment.endDate
      }
    });
  } catch (error) {
    console.error('Error updating treatment status:', error);
    res.status(500).json({ message: 'Server error while updating treatment status', error: error.message });
  }
};

// Add vital signs to a treatment
exports.addVitalSigns = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const treatment = await Treatment.findOne({ treatmentId: req.params.id });
    
    if (!treatment) {
      return res.status(404).json({ message: 'Treatment not found' });
    }
    
    // Add vital signs
    const vitalSignsData = {
      ...req.body,
      recordedBy: req.user.userId
    };
    
    treatment.vitalSigns.push(vitalSignsData);
    
    await treatment.save();
    
    res.json({
      message: 'Vital signs added successfully',
      vitalSigns: treatment.vitalSigns[treatment.vitalSigns.length - 1]
    });
  } catch (error) {
    console.error('Error adding vital signs:', error);
    res.status(500).json({ message: 'Server error while adding vital signs', error: error.message });
  }
};

// Add medication to a treatment
exports.addMedication = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const treatment = await Treatment.findOne({ treatmentId: req.params.id });
    
    if (!treatment) {
      return res.status(404).json({ message: 'Treatment not found' });
    }
    
    // Add medication
    const medicationData = {
      ...req.body,
      prescribedBy: req.user.userId
    };
    
    treatment.medications.push(medicationData);
    
    await treatment.save();
    
    res.json({
      message: 'Medication added successfully',
      medication: treatment.medications[treatment.medications.length - 1]
    });
  } catch (error) {
    console.error('Error adding medication:', error);
    res.status(500).json({ message: 'Server error while adding medication', error: error.message });
  }
};

// Add treatment note
exports.addTreatmentNote = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const treatment = await Treatment.findOne({ treatmentId: req.params.id });
    
    if (!treatment) {
      return res.status(404).json({ message: 'Treatment not found' });
    }
    
    // Add note
    const noteData = {
      content: req.body.content,
      noteType: req.body.noteType,
      createdBy: req.user.userId
    };
    
    treatment.notes.push(noteData);
    
    await treatment.save();
    
    res.json({
      message: 'Treatment note added successfully',
      note: treatment.notes[treatment.notes.length - 1]
    });
  } catch (error) {
    console.error('Error adding treatment note:', error);
    res.status(500).json({ message: 'Server error while adding treatment note', error: error.message });
  }
};
