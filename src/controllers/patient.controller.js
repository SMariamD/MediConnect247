const { validationResult } = require('express-validator');
const Patient = require('../models/patient.model');

// Create new patient
exports.createPatient = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const patient = new Patient(req.body);
    await patient.save();

    res.status(201).json({
      message: 'Patient registered successfully',
      patient
    });
  } catch (error) {
    res.status(500).json({
      error: 'Error registering patient',
      details: error.message
    });
  }
};

// Get all patients
exports.getAllPatients = async (req, res) => {
  try {
    const patients = await Patient.find()
      .populate('assignedDoctor', 'firstName lastName')
      .populate('department', 'name');
    
    res.json(patients);
  } catch (error) {
    res.status(500).json({
      error: 'Error fetching patients',
      details: error.message
    });
  }
};

// Get patient by ID
exports.getPatientById = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id)
      .populate('assignedDoctor', 'firstName lastName')
      .populate('department', 'name');
    
    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }
    
    res.json(patient);
  } catch (error) {
    res.status(500).json({
      error: 'Error fetching patient',
      details: error.message
    });
  }
};

// Update patient
exports.updatePatient = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const patient = await Patient.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    ).populate('assignedDoctor', 'firstName lastName')
     .populate('department', 'name');

    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    res.json({
      message: 'Patient updated successfully',
      patient
    });
  } catch (error) {
    res.status(500).json({
      error: 'Error updating patient',
      details: error.message
    });
  }
};

// Delete patient
exports.deletePatient = async (req, res) => {
  try {
    const patient = await Patient.findByIdAndDelete(req.params.id);
    
    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    res.json({
      message: 'Patient deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      error: 'Error deleting patient',
      details: error.message
    });
  }
};

// Assign doctor to patient
exports.assignDoctor = async (req, res) => {
  try {
    const { doctorId } = req.body;
    
    const patient = await Patient.findByIdAndUpdate(
      req.params.id,
      { assignedDoctor: doctorId },
      { new: true, runValidators: true }
    ).populate('assignedDoctor', 'firstName lastName')
     .populate('department', 'name');

    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    res.json({
      message: 'Doctor assigned successfully',
      patient
    });
  } catch (error) {
    res.status(500).json({
      error: 'Error assigning doctor',
      details: error.message
    });
  }
};
