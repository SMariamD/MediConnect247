const mongoose = require('mongoose');
const Patient = require('./patient.model');
const Service = require('./services.model');

const referralSchema = new mongoose.Schema(
  {
    patientID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      required: true,
    },
    services: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Service',
        required: true,
      }
    ],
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
  },
  { timestamps: true }
);

referralSchema.index({ patientID: 1 });

const Referral = mongoose.model('Referral', referralSchema);
module.exports = Referral;