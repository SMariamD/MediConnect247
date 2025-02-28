const mongoose = require('mongoose');

const referralSchema = new mongoose.Schema({
  referralId: {
    type: String,
    required: true,
    unique: true
  },
  patientId: {
    type: String,
    required: true,
    index: true
  },
  referringDoctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  referringDepartment: {
    type: String,
    required: true
  },
  toService: {
    type: String,
    enum: ['Radiology', 'Pathology', 'Physiotherapy', 'Blood Bank', 'Operation Theatre', 'ICU', 'CCU', 'Ward', 'Other'],
    required: true
  },
  toDepartment: {
    type: String,
    required: true
  },
  reasonForReferral: {
    type: String,
    required: true
  },
  clinicalInformation: {
    type: String,
    required: true
  },
  urgency: {
    type: String,
    enum: ['Routine', 'Urgent', 'Emergency'],
    default: 'Routine'
  },
  status: {
    type: String,
    enum: ['Pending', 'Accepted', 'Completed', 'Rejected', 'Cancelled'],
    default: 'Pending'
  },
  requestedTests: [{
    type: String
  }],
  notes: {
    type: String
  },
  referralDate: {
    type: Date,
    default: Date.now
  },
  completedDate: {
    type: Date
  },
  acceptedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  results: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Pre-save hook for generating referral ID
referralSchema.pre('save', async function(next) {
  if (this.isNew) {
    try {
      // Format: RF-YY-service code-5-digit number
      const serviceCodes = {
        'Radiology': 'RAD',
        'Pathology': 'PAT',
        'Physiotherapy': 'PHY',
        'Blood Bank': 'BLD',
        'Operation Theatre': 'OPT',
        'ICU': 'ICU',
        'CCU': 'CCU',
        'Ward': 'WRD',
        'Other': 'OTH'
      };
      
      const currentYear = new Date().getFullYear().toString().substr(-2);
      const serviceCode = serviceCodes[this.toService] || 'OTH';
      
      // Find the highest referral number for this year and service
      const latestReferral = await this.constructor.findOne(
        { referralId: new RegExp(`^RF-${currentYear}-${serviceCode}`) },
        { referralId: 1 },
        { sort: { referralId: -1 } }
      );
      
      let sequence = 1;
      if (latestReferral) {
        // Extract the sequence number from the latest referral ID
        const lastSequence = parseInt(latestReferral.referralId.split('-').pop());
        sequence = lastSequence + 1;
      }
      
      // Format the sequence as a 5-digit number
      const formattedSequence = sequence.toString().padStart(5, '0');
      
      // Set the referral ID
      this.referralId = `RF-${currentYear}-${serviceCode}-${formattedSequence}`;
    } catch (error) {
      return next(error);
    }
  }
  
  this.updatedAt = new Date();
  next();
});

const Referral = mongoose.model('Referral', referralSchema);

module.exports = Referral;
