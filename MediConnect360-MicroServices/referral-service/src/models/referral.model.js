const mongoose = require('mongoose');

const referralSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true
  },
  referringDoctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  specialistId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  speciality: {
    type: String,
    required: true
  },
  reason: {
    type: String,
    required: true
  },
  urgency: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Emergency'],
    default: 'Medium'
  },
  status: {
    type: String,
    enum: ['Pending', 'Accepted', 'Rejected', 'Completed', 'Cancelled'],
    default: 'Pending'
  },
  appointmentDate: {
    type: Date
  },
  clinicalInformation: {
    diagnosis: String,
    symptoms: [String],
    treatmentHistory: String,
    medications: [{
      name: String,
      dosage: String,
      frequency: String
    }],
    attachments: [{
      name: String,
      url: String,
      type: String
    }]
  },
  notes: [{
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    content: String,
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  insurance: {
    requiresPreAuth: Boolean,
    preAuthStatus: {
      type: String,
      enum: ['Not Required', 'Pending', 'Approved', 'Denied'],
      default: 'Not Required'
    },
    preAuthNumber: String
  }
}, {
  timestamps: true
});

// Add indexes for common queries
referralSchema.index({ patientId: 1 });
referralSchema.index({ referringDoctorId: 1 });
referralSchema.index({ specialistId: 1 });
referralSchema.index({ status: 1 });
referralSchema.index({ urgency: 1 });
referralSchema.index({ appointmentDate: 1 });

const Referral = mongoose.model('Referral', referralSchema);

module.exports = Referral;
