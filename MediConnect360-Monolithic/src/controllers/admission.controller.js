const Admission = require('../models/admission.model');
const Patient = require('../models/patient.model');

const admitPatient = async (req, res) => {
  try {
    const { patientID, ward } = req.body;
    const patient = await Patient.findById(patientID);
    if (!patient) {
      return res.status(404).json({ message: "Patient not found. Please register the patient first." });
    }

    const admission = new Admission({
      patientID,
      ward,
      status: "Admitted",
    });

    await admission.save();
    res.status(201).json({ message: "Patient admitted successfully", admission });
  } catch (error) {
    res.status(500).json({ message: "Error admitting patient", error: error.message });
  }
};

const getAdmissionDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const admission = await Admission.findById(id).populate('patientID', 'name age contact');

    if (!admission) {
      return res.status(404).json({ message: "Admission not found" });
    }

    res.json({ message: "Admission details fetched successfully", admission });
  } catch (error) {
    res.status(500).json({ message: "Error fetching admission details", error: error.message });
  }
};

module.exports = { admitPatient, getAdmissionDetails };