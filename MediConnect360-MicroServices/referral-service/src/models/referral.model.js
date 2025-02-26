const mongoose = require('mongoose');

const referralSchema = new mongoose.Schema(
  {
    patientID: {
      type: String,  // Changed to String since we're not using direct MongoDB references
      required: true,
    },
    referredFrom: {
      type: String,
      enum: ['OPD', 'A&E', 'Ward'],
      required: true,
    },
    referredTo: {
      type: String,
      enum: ['Radiology', 'Pathology', 'Physiotherapy', 'Blood Bank', 'Operation Theatres'],
      required: true,
    },
    referralDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['Pending', 'Completed', 'In Progress'],
      default: 'Pending',
    },
    notes: {
      type: String,
      default: '',
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Urgent'],
      default: 'Medium',
    },
  },
  { timestamps: true }
);

referralSchema.index({ patientID: 1 });

const Referral = mongoose.model('Referral', referralSchema);
module.exports = Referral;