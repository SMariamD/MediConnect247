const { validationResult } = require('express-validator');
const Referral = require('../models/Referral');

// Create a new referral
exports.createReferral = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Create referral data from request body
    const referralData = {
      ...req.body,
      referringDoctor: req.user.userId,
      referringDepartment: req.user.department
    };

    const referral = new Referral(referralData);
    
    // Save referral to database
    await referral.save();

    res.status(201).json({
      message: 'Referral created successfully',
      referral: {
        referralId: referral.referralId,
        patientId: referral.patientId,
        toService: referral.toService,
        toDepartment: referral.toDepartment,
        urgency: referral.urgency,
        status: referral.status,
        referralDate: referral.referralDate
      }
    });
  } catch (error) {
    console.error('Referral creation error:', error);
    res.status(500).json({ message: 'Server error during referral creation', error: error.message });
  }
};

// Get all referrals for a patient
exports.getPatientReferrals = async (req, res) => {
  try {
    const { patientId } = req.params;
    
    const referrals = await Referral.find({ patientId })
      .sort({ referralDate: -1 });
    
    res.json(referrals);
  } catch (error) {
    console.error('Error fetching patient referrals:', error);
    res.status(500).json({ message: 'Server error while fetching referrals', error: error.message });
  }
};

// Get all referrals for a department
exports.getDepartmentReferrals = async (req, res) => {
  try {
    const { department } = req.params;
    
    const referrals = await Referral.find({ toDepartment: department })
      .sort({ referralDate: -1 });
    
    res.json(referrals);
  } catch (error) {
    console.error('Error fetching department referrals:', error);
    res.status(500).json({ message: 'Server error while fetching referrals', error: error.message });
  }
};

// Get a single referral by ID
exports.getReferralById = async (req, res) => {
  try {
    const referral = await Referral.findOne({ referralId: req.params.id });
    
    if (!referral) {
      return res.status(404).json({ message: 'Referral not found' });
    }
    
    res.json(referral);
  } catch (error) {
    console.error('Error fetching referral:', error);
    res.status(500).json({ message: 'Server error while fetching referral', error: error.message });
  }
};

// Update referral status
exports.updateReferralStatus = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const { status } = req.body;
    
    const referral = await Referral.findOne({ referralId: req.params.id });
    
    if (!referral) {
      return res.status(404).json({ message: 'Referral not found' });
    }
    
    // Update status
    referral.status = status;
    
    // If accepting, set acceptedBy
    if (status === 'Accepted') {
      referral.acceptedBy = req.user.userId;
    }
    
    // If completing, set completedDate
    if (status === 'Completed') {
      referral.completedDate = new Date();
    }
    
    await referral.save();
    
    res.json({
      message: 'Referral status updated successfully',
      referral: {
        referralId: referral.referralId,
        status: referral.status,
        acceptedBy: referral.acceptedBy,
        completedDate: referral.completedDate
      }
    });
  } catch (error) {
    console.error('Error updating referral status:', error);
    res.status(500).json({ message: 'Server error while updating referral status', error: error.message });
  }
};

// Add results to a referral
exports.addReferralResults = async (req, res) => {
  try {
    const { results } = req.body;
    
    if (!results) {
      return res.status(400).json({ message: 'Results are required' });
    }
    
    const referral = await Referral.findOne({ referralId: req.params.id });
    
    if (!referral) {
      return res.status(404).json({ message: 'Referral not found' });
    }
    
    // Update results
    referral.results = results;
    
    // If adding results, also mark as completed
    referral.status = 'Completed';
    referral.completedDate = new Date();
    
    await referral.save();
    
    res.json({
      message: 'Referral results added successfully',
      referral: {
        referralId: referral.referralId,
        status: referral.status,
        completedDate: referral.completedDate
      }
    });
  } catch (error) {
    console.error('Error adding referral results:', error);
    res.status(500).json({ message: 'Server error while adding referral results', error: error.message });
  }
};
