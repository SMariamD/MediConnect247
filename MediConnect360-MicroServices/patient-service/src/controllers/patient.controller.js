const Patient = require('../models/patient.model');
const { publishEvent } = require('../utils/messageQueue');

const patientController = {
  // Create a new patient
  async createPatient(req, res) {
    try {
      const patientData = req.body;
      const patient = new Patient(patientData);
      await patient.save();

      // Publish event for patient creation
      await publishEvent('patient.created', {
        patientId: patient._id,
        userId: patient.userId
      });

      res.status(201).json(patient);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  // Get patient by ID
  async getPatientById(req, res) {
    try {
      const patient = await Patient.findById(req.params.id);
      if (!patient) {
        return res.status(404).json({ error: 'Patient not found' });
      }
      res.json(patient);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Get patient by user ID
  async getPatientByUserId(req, res) {
    try {
      const patient = await Patient.findOne({ userId: req.params.userId });
      if (!patient) {
        return res.status(404).json({ error: 'Patient not found' });
      }
      res.json(patient);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Update patient
  async updatePatient(req, res) {
    try {
      const patient = await Patient.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
      );
      
      if (!patient) {
        return res.status(404).json({ error: 'Patient not found' });
      }

      // Publish event for patient update
      await publishEvent('patient.updated', {
        patientId: patient._id,
        userId: patient.userId,
        updates: req.body
      });

      res.json(patient);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  // Delete patient
  async deletePatient(req, res) {
    try {
      const patient = await Patient.findByIdAndDelete(req.params.id);
      
      if (!patient) {
        return res.status(404).json({ error: 'Patient not found' });
      }

      // Publish event for patient deletion
      await publishEvent('patient.deleted', {
        patientId: patient._id,
        userId: patient.userId
      });

      res.json({ message: 'Patient deleted successfully' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Add medical history
  async addMedicalHistory(req, res) {
    try {
      const patient = await Patient.findByIdAndUpdate(
        req.params.id,
        { $push: { medicalHistory: req.body } },
        { new: true, runValidators: true }
      );

      if (!patient) {
        return res.status(404).json({ error: 'Patient not found' });
      }

      await publishEvent('patient.medicalHistory.added', {
        patientId: patient._id,
        medicalHistory: req.body
      });

      res.json(patient);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  // Update insurance information
  async updateInsurance(req, res) {
    try {
      const patient = await Patient.findByIdAndUpdate(
        req.params.id,
        { $set: { insuranceInfo: req.body } },
        { new: true, runValidators: true }
      );

      if (!patient) {
        return res.status(404).json({ error: 'Patient not found' });
      }

      await publishEvent('patient.insurance.updated', {
        patientId: patient._id,
        insuranceInfo: req.body
      });

      res.json(patient);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
};

module.exports = patientController;
