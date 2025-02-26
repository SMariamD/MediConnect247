const Referral = require('../models/referral.model');
const Service = require('../models/services.model');
const asyncHandler = require('../middleware/asyncHandler');
const { patientServiceClient } = require('../utils/serviceClient');

// Create Referral
const createReferral = asyncHandler(async (req, res) => {
  const { patientID, services, referredFrom, referredTo } = req.body;

  if (!patientID || !services || services.length === 0 || !referredFrom || !referredTo) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  // Verify patient exists
  try {
    await patientServiceClient.get(`/patients/${patientID}/details`, {
      headers: { authorization: req.headers.authorization }
    });
  } catch (error) {
    if (error.response?.status === 404) {
      return res.status(404).json({ message: 'Patient not found' });
    }
    throw error;
  }

  const validServices = await Service.find({ _id: { $in: services } });
  if (validServices.length !== services.length) {
    return res.status(400).json({ message: 'Invalid service IDs provided' });
  }

  const newReferral = new Referral({ patientID, services, referredFrom, referredTo });
  await newReferral.save();

  // Notify patient service about the referral
  try {
    await patientServiceClient.post('/patients/notify-referral', {
      patientID,
      referralId: newReferral._id,
      services: validServices.map(s => s.serviceName),
      referredFrom,
      referredTo
    }, {
      headers: { authorization: req.headers.authorization }
    });
  } catch (error) {
    console.error('Failed to notify patient service:', error.message);
  }

  res.status(201).json({ message: 'Referral created successfully', referral: newReferral });
});

// View Referral Details
const viewReferralDetails = asyncHandler(async (req, res) => {
  const referral = await Referral.findById(req.params.id)
    .populate('services', 'serviceName department description');

  if (!referral) {
    return res.status(404).json({ message: 'Referral not found' });
  }

  // Get patient details from patient service
  try {
    const patientResponse = await patientServiceClient.get(`/patients/${referral.patientID}/details`, {
      headers: { authorization: req.headers.authorization }
    });
    referral.patientDetails = patientResponse.data;
  } catch (error) {
    console.error('Failed to fetch patient details:', error.message);
    referral.patientDetails = { error: 'Failed to fetch patient details' };
  }

  res.status(200).json({ referral });
});

// Update Referral Status
const updateReferralStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['Pending', 'In Progress', 'Completed'];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: 'Invalid status value' });
  }

  const referral = await Referral.findByIdAndUpdate(
    req.params.id, 
    { status }, 
    { new: true }
  );

  if (!referral) {
    return res.status(404).json({ message: 'Referral not found' });
  }

  // Notify patient service about status update
  try {
    await patientServiceClient.post('/patients/notify-referral-status', {
      patientID: referral.patientID,
      referralId: referral._id,
      status
    }, {
      headers: { authorization: req.headers.authorization }
    });
  } catch (error) {
    console.error('Failed to notify patient service:', error.message);
  }

  res.status(200).json({ message: 'Referral status updated', referral });
});

// List Patient Referrals
const listPatientReferrals = asyncHandler(async (req, res) => {
  const { patientID } = req.params;

  // Verify patient exists
  try {
    await patientServiceClient.get(`/patients/${patientID}/details`, {
      headers: { authorization: req.headers.authorization }
    });
  } catch (error) {
    if (error.response?.status === 404) {
      return res.status(404).json({ message: 'Patient not found' });
    }
    throw error;
  }

  const referrals = await Referral.find({ patientID })
    .populate('services', 'serviceName department description');

  if (!referrals.length) {
    return res.status(404).json({ message: 'No referrals found for this patient' });
  }

  res.status(200).json({ referrals });
});

module.exports = { createReferral, viewReferralDetails, updateReferralStatus, listPatientReferrals };