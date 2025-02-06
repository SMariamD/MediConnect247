const Pathology = require('../models/Pathology.model');
const Radiology = require('../models/Radiology.model');
const mongoose = require('mongoose');

// Pathology Registration Logic
exports.registerPathologyTest = async (req, res) => {
  try {
    const { patientId, testName, testDate, results } = req.body;

    if (!mongoose.Types.ObjectId.isValid(patientId)) {
      return res.status(400).json({ error: 'Invalid Patient ID' });
    }

    const newPathology = new Pathology({
      patientId,
      testName,  // Corrected from testType to testName
      testDate,
      results,   // Added results to be passed
    });

    await newPathology.save();
    return res.status(201).json({
      message: 'Patient registered for Pathology test successfully',
      data: newPathology,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
};

// Radiology Registration Logic
exports.registerRadiologyTest = async (req, res) => {
  try {
    const { patientId, testType, testDate, results } = req.body;

    if (!mongoose.Types.ObjectId.isValid(patientId)) {
      return res.status(400).json({ error: 'Invalid Patient ID' });
    }

    const newRadiology = new Radiology({
      patientId,
      testType,
      testDate,
      results, // Optional results, if provided
    });

    await newRadiology.save();
    return res.status(201).json({
      message: 'Patient registered for Radiology test successfully',
      data: newRadiology,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
};

// Get Pathology Test Details Logic
exports.getPathologyTestDetails = async (req, res) => {
  try {
    const test = await Pathology.findById(req.params.id).populate('patientId');

    if (!test) {
      return res.status(404).json({ error: 'Test not found' });
    }

    return res.status(200).json(test);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
};

// Get Radiology Test Details Logic
exports.getRadiologyTestDetails = async (req, res) => {
  try {
    const test = await Radiology.findById(req.params.id).populate('patientId');

    if (!test) {
      return res.status(404).json({ error: 'Test not found' });
    }

    return res.status(200).json(test);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
};