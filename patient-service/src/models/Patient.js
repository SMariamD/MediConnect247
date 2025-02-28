const mongoose = require('mongoose');

// Schema for medical history
const medicalHistorySchema = new mongoose.Schema({
  condition: {
    type: String,
    required: true
  },
  diagnosedDate: {
    type: Date
  },
  notes: {
    type: String
  },
  medication: {
    type: String
  }
});

// Schema for allergies
const allergySchema = new mongoose.Schema({
  allergen: {
    type: String,
    required: true
  },
  severity: {
    type: String,
    enum: ['Mild', 'Moderate', 'Severe'],
    required: true
  },
  reaction: {
    type: String
  }
});

// Schema for emergency contact
const emergencyContactSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  relationship: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  address: {
    type: String
  }
});

// Main patient schema
const patientSchema = new mongoose.Schema({
  patientID: {
    type: String,
    required: true,
    unique: true
  },
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  dateOfBirth: {
    type: Date,
    required: true
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
    required: true
  },
  address: {
    street: {
      type: String,
      required: true
    },
    city: {
      type: String,
      required: true
    },
    state: {
      type: String,
      required: true
    },
    zipCode: {
      type: String,
      required: true
    },
    country: {
      type: String,
      required: true
    }
  },
  contactInformation: {
    phone: {
      type: String,
      required: true
    },
    email: {
      type: String,
      trim: true,
      lowercase: true
    }
  },
  emergencyContacts: [emergencyContactSchema],
  bloodType: {
    type: String,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown']
  },
  allergies: [allergySchema],
  medicalHistory: [medicalHistorySchema],
  registrationType: {
    type: String,
    enum: ['OPD', 'A&E', 'Ward'],
    required: true
  },
  registrationDate: {
    type: Date,
    default: Date.now
  },
  registeredBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  department: {
    type: String,
    enum: ['Medicine', 'Surgery', 'Orthopedics', 'Pediatrics', 'ENT', 'Ophthalmology', 'Gynecology', 'Dermatology', 'Oncology', 'A&E', 'OPD', 'General'],
    required: true
  },
  status: {
    type: String,
    enum: ['Active', 'Discharged', 'Referred', 'Deceased'],
    default: 'Active'
  },
  currentComplaint: {
    type: String,
    required: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Virtual for patient's full name
patientSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Virtual for patient's age
patientSchema.virtual('age').get(function() {
  if (!this.dateOfBirth) return null;
  
  const today = new Date();
  const birthDate = new Date(this.dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDifference = today.getMonth() - birthDate.getMonth();
  
  if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
});

// Pre-save hook for generating patient ID
patientSchema.pre('save', async function(next) {
  if (this.isNew) {
    try {
      // Format: MC-YY-department code-5-digit number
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
      
      // Find the highest patient number for this year and department
      const latestPatient = await this.constructor.findOne(
        { patientID: new RegExp(`^MC-${currentYear}-${departmentCode}`) },
        { patientID: 1 },
        { sort: { patientID: -1 } }
      );
      
      let sequence = 1;
      if (latestPatient) {
        // Extract the sequence number from the latest patient ID
        const lastSequence = parseInt(latestPatient.patientID.split('-').pop());
        sequence = lastSequence + 1;
      }
      
      // Format the sequence as a 5-digit number
      const formattedSequence = sequence.toString().padStart(5, '0');
      
      // Set the patient ID
      this.patientID = `MC-${currentYear}-${departmentCode}-${formattedSequence}`;
    } catch (error) {
      return next(error);
    }
  }
  
  next();
});

// Set updatedAt whenever a document is saved
patientSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Ensure virtuals are included in JSON output
patientSchema.set('toJSON', { virtuals: true });
patientSchema.set('toObject', { virtuals: true });

const Patient = mongoose.model('Patient', patientSchema);

module.exports = Patient;
