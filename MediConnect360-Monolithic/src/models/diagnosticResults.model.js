const mongoose = require('mongoose');
const Patient = require('./patient.model');
const LabRegistration = require('./labRegistration.model');  // Reference to LabRegistration model

const diagnosticResultSchema = new mongoose.Schema({
  patientID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient', // Linking to the Patient model
    required: true,
  },
  testName: {
    type: String,
    required: true,
  },
  result: {
    type: String,
    required: true,
  },
  testDate: {
    type: Date,
    default: Date.now,
  },
  status: {
    type: String,
    enum: ['Pending', 'Completed'],
    default: 'Pending',
  },
});

// Optional: Add a method to check if the diagnostic result exists for the patient and test
diagnosticResultSchema.statics.isTestRegisteredForPatient = async function(patientID, testName) {
  const labTest = await LabRegistration.findOne({ patientID, testType: testName });
  return labTest !== null;
};

// Method to update or add diagnostic result
diagnosticResultSchema.statics.addOrUpdateResult = async function(patientID, testName, result) {
  // Check if the lab test exists for this patient
  const labTest = await LabRegistration.findOne({ patientID, testType: testName });
  
  if (!labTest) {
    throw new Error('Lab test not registered for this patient');
  }

  // Check if a result already exists for this test and update or create
  const existingResult = await this.findOne({ patientID, testName });
  
  if (existingResult) {
    // Update existing result
    existingResult.result = result;
    existingResult.status = 'Completed';  // Set status to Completed
    await existingResult.save();
    return existingResult;
  } else {
    // Create new result
    const newResult = new this({
      patientID,
      testName,
      result,
      status: 'Completed', // New result is completed by default
    });
    await newResult.save();
    return newResult;
  }
};

module.exports = mongoose.model('DiagnosticResult', diagnosticResultSchema);