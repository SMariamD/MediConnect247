const DischargeSummary = require("../models/dischargeSummary.model");
const Patient = require("../models/patient.model");
const User = require("../models/user.model");
const DiagnosticResult = require("../models/diagnosticResults.model"); // Import DiagnosticResult model

const generateDischargeSummary = async (req, res) => {
  try {
    const { patientID, doctorID, diagnosis, treatmentGiven, followUpInstructions } = req.body;

    // Check if patient exists
    const patient = await Patient.findById(patientID);
    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    // Check if doctor exists and is authorized
    const doctor = await User.findById(doctorID);
    if (!doctor || doctor.role !== "Doctor") {
      return res.status(404).json({ message: "Doctor not found or not authorized" });
    }

    // Fetch diagnostic results for the patient
    // const diagnosticResults = await DiagnosticResult.find({ patientID });
    const diagnosticResults = await DiagnosticResult.find({ patientID, status: "Completed" });

    // Create the discharge summary
    const dischargeSummary = new DischargeSummary({
      patientID,
      doctorID,
      diagnosis,
      treatmentGiven,
      followUpInstructions,
      diagnosticResults: diagnosticResults.map(result => result._id), // Link diagnostic results by ID
    });

    // Save discharge summary
    await dischargeSummary.save();

    const populatedDischargeSummary = await DischargeSummary.findById(dischargeSummary._id)
      .populate('diagnosticResults', 'testName result'); // Populate diagnosticResults with selected fields

    // Respond with the created discharge summary
    res.status(201).json({
      message: "Discharge summary generated successfully",
      populatedDischargeSummary,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error generating discharge summary",
      error: error.message,
    });
  }
};

module.exports = { generateDischargeSummary };