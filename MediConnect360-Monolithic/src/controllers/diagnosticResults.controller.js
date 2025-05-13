const Patient = require('../models/patient.model');
const LabRegistration = require('../models/labRegistration.model');
const DiagnosticResult = require('../models/diagnosticResults.model');

// Import diagnostic results automatically
const importDiagnosticResults = async (req, res) => {
  try {
    const { patientID, testName, result } = req.body;

    // Check if patient exists
    const patient = await Patient.findById(patientID);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Check if the lab test is registered for the patient
    const labTest = await LabRegistration.findOne({ patientID, testType: testName });
    if (!labTest) {
      return res.status(400).json({ message: 'Lab test not registered for this patient' });
    }

    // Add or update diagnostic result
    const diagnosticResult = await DiagnosticResult.addOrUpdateResult(patientID, testName, result);

    res.status(200).json({
      message: 'Diagnostic result imported successfully',
      diagnosticResult,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error importing diagnostic result', error: error.message });
  }
};

// Fetch diagnostic results for a patient
const getDiagnosticResults = async (req, res) => {
  try {
    const results = await DiagnosticResult.find({ patientID: req.params.patientID });
    if (!results.length) {
      return res.status(404).json({ message: 'No diagnostic results found for this patient' });
    }
    res.status(200).json(results);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching diagnostic results', error: error.message });
  }
};

module.exports = { importDiagnosticResults, getDiagnosticResults };