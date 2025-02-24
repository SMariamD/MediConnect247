const Referral = require('../models/referral.model');
const { publishEvent } = require('../utils/messageQueue');

const referralController = {
  // Create a new referral
  async createReferral(req, res) {
    try {
      const referralData = req.body;
      const referral = new Referral(referralData);
      await referral.save();

      // Publish event for referral creation
      await publishEvent('referral.created', {
        referralId: referral._id,
        patientId: referral.patientId,
        specialistId: referral.specialistId,
        urgency: referral.urgency
      });

      res.status(201).json(referral);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  // Get referral by ID
  async getReferralById(req, res) {
    try {
      const referral = await Referral.findById(req.params.id)
        .populate('patientId', 'firstName lastName')
        .populate('referringDoctorId', 'firstName lastName speciality')
        .populate('specialistId', 'firstName lastName speciality');

      if (!referral) {
        return res.status(404).json({ error: 'Referral not found' });
      }
      res.json(referral);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Get referrals by patient ID
  async getReferralsByPatient(req, res) {
    try {
      const referrals = await Referral.find({ patientId: req.params.patientId })
        .populate('referringDoctorId', 'firstName lastName speciality')
        .populate('specialistId', 'firstName lastName speciality')
        .sort({ createdAt: -1 });

      res.json(referrals);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Get referrals for a specialist
  async getSpecialistReferrals(req, res) {
    try {
      const referrals = await Referral.find({ specialistId: req.params.specialistId })
        .populate('patientId', 'firstName lastName')
        .populate('referringDoctorId', 'firstName lastName speciality')
        .sort({ urgency: -1, createdAt: -1 });

      res.json(referrals);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Update referral status
  async updateReferralStatus(req, res) {
    try {
      const { status } = req.body;
      const referral = await Referral.findByIdAndUpdate(
        req.params.id,
        { status },
        { new: true, runValidators: true }
      );

      if (!referral) {
        return res.status(404).json({ error: 'Referral not found' });
      }

      // Publish event for status update
      await publishEvent('referral.status.updated', {
        referralId: referral._id,
        patientId: referral.patientId,
        status: status
      });

      res.json(referral);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  // Add note to referral
  async addNote(req, res) {
    try {
      const { content } = req.body;
      const note = {
        author: req.user._id,
        content,
        timestamp: new Date()
      };

      const referral = await Referral.findByIdAndUpdate(
        req.params.id,
        { $push: { notes: note } },
        { new: true, runValidators: true }
      );

      if (!referral) {
        return res.status(404).json({ error: 'Referral not found' });
      }

      // Publish event for note addition
      await publishEvent('referral.note.added', {
        referralId: referral._id,
        note: note
      });

      res.json(referral);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  // Update appointment date
  async updateAppointment(req, res) {
    try {
      const { appointmentDate } = req.body;
      const referral = await Referral.findByIdAndUpdate(
        req.params.id,
        { appointmentDate },
        { new: true, runValidators: true }
      );

      if (!referral) {
        return res.status(404).json({ error: 'Referral not found' });
      }

      // Publish event for appointment update
      await publishEvent('referral.appointment.updated', {
        referralId: referral._id,
        patientId: referral.patientId,
        appointmentDate: appointmentDate
      });

      res.json(referral);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  // Update insurance pre-authorization
  async updatePreAuth(req, res) {
    try {
      const { requiresPreAuth, preAuthStatus, preAuthNumber } = req.body;
      const referral = await Referral.findByIdAndUpdate(
        req.params.id,
        {
          'insurance.requiresPreAuth': requiresPreAuth,
          'insurance.preAuthStatus': preAuthStatus,
          'insurance.preAuthNumber': preAuthNumber
        },
        { new: true, runValidators: true }
      );

      if (!referral) {
        return res.status(404).json({ error: 'Referral not found' });
      }

      // Publish event for pre-auth update
      await publishEvent('referral.preauth.updated', {
        referralId: referral._id,
        insurance: referral.insurance
      });

      res.json(referral);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
};

module.exports = referralController;
