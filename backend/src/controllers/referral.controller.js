const Referral = require("../models/referral.model");
const Patient = require("../models/patient.model");
const Service = require("../models/services.model");

// Create Referral
const createReferral = async (req, res) => {
  try {
    const { patientID, services, referredFrom, referredTo } = req.body;

    if (!patientID || !services || services.length === 0 || !referredFrom || !referredTo) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const validServices = await Service.find({ _id: { $in: services } });
    if (validServices.length !== services.length) {
      return res.status(400).json({ message: "Invalid service IDs provided" });
    }

    const patient = await Patient.findById(patientID);
    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    const newReferral = new Referral({ patientID, services, referredFrom, referredTo });
    await newReferral.save();

    res.status(201).json({ message: "Referral created successfully", referral: newReferral });
  } catch (error) {
    res.status(500).json({ message: "Internal server error", error: error.message });
  }
};

// View Referral Details
const viewReferralDetails = async (req, res) => {
  try {
    const referral = await Referral.findById(req.params.id)
      .populate("patientID", "fullName age gender contactInfo")
      .populate("services", "serviceName department description");

    if (!referral) {
      return res.status(404).json({ message: "Referral not found" });
    }

    res.status(200).json({ referral });
  } catch (error) {
    res.status(500).json({ message: "Internal server error", error: error.message });
  }
};

// Update Referral Status
const updateReferralStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ["Pending", "In Progress", "Completed"];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const referral = await Referral.findByIdAndUpdate(req.params.id, { status }, { new: true });

    if (!referral) {
      return res.status(404).json({ message: "Referral not found" });
    }

    res.status(200).json({ message: "Referral status updated", referral });
  } catch (error) {
    res.status(500).json({ message: "Internal server error", error: error.message });
  }
};

// List Patient Referrals
const listPatientReferrals = async (req, res) => {
  try {
    const { patientID } = req.params;
    const referrals = await Referral.find({ patientID })
      .populate("patientID", "fullName age gender contactInfo")
      .populate("services", "serviceName department description");

    if (!referrals.length) {
      return res.status(404).json({ message: "No referrals found for this patient" });
    }

    res.status(200).json({ referrals });
  } catch (error) {
    res.status(500).json({ message: "Internal server error", error: error.message });
  }
};

module.exports = { createReferral, viewReferralDetails, updateReferralStatus, listPatientReferrals };