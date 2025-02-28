const mongoose = require('mongoose');

// Schema for vital signs
const vitalSignsSchema = new mongoose.Schema({
  temperature: {
    type: Number,
    required: true
  },
  bloodPressureSystolic: {
    type: Number,
    required: true
  },
  bloodPressureDiastolic: {
    type: Number,
    required: true
  },
  pulseRate: {
    type: Number,
    required: true
  },
  respiratoryRate: {
    type: Number
  },
  oxygenSaturation: {
    type: Number
  },
  recordedAt: {
    type: Date,
    default: Date.now
  },
  recordedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
});

// Schema for medication
const medicationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  dosage: {
    type: String,
    required: true
  },
  route: {
    type: String,
    enum: ['Oral', 'Intravenous', 'Intramuscular', 'Subcutaneous', 'Topical', 'Inhalation', 'Other'],
    required: true
  },
  frequency: {
    type: String,
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date
  },
  prescribedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['Active', 'Completed', 'Discontinued'],
    default: 'Active'
  },
  notes: {
    type: String
  }
});

// Schema for treatment notes
const treatmentNoteSchema = new mongoose.Schema({
  content: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  noteType: {
    type: String,
    enum: ['Doctor', 'Nurse', 'Paramedic'],
    required: true
  }
});

// Main treatment schema
const treatmentSchema = new mongoose.Schema({
  patientId: {
    type: String,
    required: true,
    index: true
  },
  treatmentId: {
    type: String,
    required: true,
    unique: true
  },
  diagnosis: {
    primary: {
      type: String,
      required: true
    },
    secondary: [String]
  },
  treatmentPlan: {
    type: String,
    required: true
  },
  startDate: {
    type: Date,
    default: Date.now,
    required: true
  },
  endDate: {
    type: Date
  },
  vitalSigns: [vitalSignsSchema],
  medications: [medicationSchema],
  notes: [treatmentNoteSchema],
  assignedDoctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  department: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['Active', 'Completed', 'Discontinued'],
    default: 'Active'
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

// Pre-save hook for generating treatment ID
treatmentSchema.pre('save', async function(next) {
  if (this.isNew) {
    try {
      // Format: TR-YY-department code-5-digit number
      const departmentCodes = {
        'Medicine': 'MED',
        'Surgery': 'SUR',
        'Orthopedics': 'ORT',
        'Pediatrics': 'PED',
        'ENT': 'ENT',
        'Ophthalmology': 'OPH',
        'Gynecology': 'GYN',
        'Dermatology': 'DER',
        'Oncology': 'ONC',
        'A&E': 'AE',
        'OPD': 'OPD',
        'General': 'GEN'
      };
      
      const currentYear = new Date().getFullYear().toString().substr(-2);
      const departmentCode = departmentCodes[this.department] || 'GEN';
      
      // Find the highest treatment number for this year and department
      const latestTreatment = await this.constructor.findOne(
        { treatmentId: new RegExp(`^TR-${currentYear}-${departmentCode}`) },
        { treatmentId: 1 },
        { sort: { treatmentId: -1 } }
      );
      
      let sequence = 1;
      if (latestTreatment) {
        // Extract the sequence number from the latest treatment ID
        const lastSequence = parseInt(latestTreatment.treatmentId.split('-').pop());
        sequence = lastSequence + 1;
      }
      
      // Format the sequence as a 5-digit number
      const formattedSequence = sequence.toString().padStart(5, '0');
      
      // Set the treatment ID
      this.treatmentId = `TR-${currentYear}-${departmentCode}-${formattedSequence}`;
    } catch (error) {
      return next(error);
    }
  }
  
  this.updatedAt = new Date();
  next();
});

const Treatment = mongoose.model('Treatment', treatmentSchema);

module.exports = Treatment;
