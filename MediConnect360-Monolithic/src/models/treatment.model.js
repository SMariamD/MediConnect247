const mongoose = require('mongoose');

const treatmentSchema = new mongoose.Schema({
  patientID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true,
  },
  doctorID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  diagnosis: {
    type: String,
    required: true,
  },
  treatmentPlan: {
    type: String,
    required: true,
  },
  progressNotes: {
    type: String,
  },
  vitalSigns: {
    temperature: { type: Number },
    bloodPressure: { type: String },
    pulseRate: { type: Number },
    updatedAt: { type: Date, default: Date.now },
  },
  medications: [
    {
      medicationName: { type: String, required: true },
      dosage: { type: String },
      frequency: { type: String },
      startDate: { type: Date, default: Date.now },
      endDate: { type: Date },
    },
  ],
  date: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true });

module.exports = mongoose.model('Treatment', treatmentSchema);