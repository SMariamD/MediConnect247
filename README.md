# MediConnect: Hospital Patient Information System

## F21AO DevOps Group Project Submission (28-February-2025)
Welcome, this is the main entrypoint of the repository.

## Team Members
- Anugraha Antoo Kanjookaran (H00460688)
- Fiyifoluwa Onafeso (H00466745)
- Syeda Mariam Danish (H00473375)
- Sagar Mamindla (H00491874)

## Microservices Implemented
Our methodology was to design a modular system that separates concerns while ensuring seamless communication between components. We implemented 3 core microservices:

1. **Authentication Service**: Handles user management and security
2. **Patient Registration Service**: Manages patient information and records
3. **Treatment and Referral Service**: Handles medical treatments and department referrals

## System Architecture

### Authentication Service
- **User Management**: Registration and login for hospital staff
- **Role-Based Access Control**: Implements distinct roles (admin, registration_clerk, doctor)
- **JWT Authentication**: Provides secure token-based authentication
- **Password Security**: Implements bcrypt hashing for password protection
- **API Endpoints**:
  - `/api/auth/register` - Register a new user
  - `/api/auth/login` - Login and receive JWT token
  - `/health` - Service health check

### Patient Registration Service
- **Patient Management**: Complete patient registration with comprehensive validation
- **Unique Patient IDs**: Generates IDs with format: MC-{YEAR}-{DEPARTMENT_CODE}-{SEQUENCE}
- **Patient Records**: Stores detailed patient information
- **API Endpoints**:
  - `/api/patients/register` - Register a new patient
  - `/api/patients/:patientID` - Get or update patient information
  - `/health` - Service health check

### Treatment and Referral Service
- **Treatment Management**: Creation and tracking of patient treatments
- **Referral System**: Inter-departmental patient referrals
- **Medical Records**: Documentation of diagnoses, treatments, and lab results
- **API Endpoints**:
  - `/api/treatments` - Create or retrieve treatments
  - `/api/treatments/patient/:patientId` - Get treatments for a specific patient
  - `/api/referrals` - Manage patient referrals
  - `/health` - Service health check

## How to Run

### Prerequisites
- Node.js (v16+)
- MongoDB (local instance or MongoDB Atlas)
- Postman (for testing)

### Configuration
1. Clone this repository
2. Install dependencies for each service:
   ```
   cd authentication-service && npm install
   cd ../patient-service && npm install
   cd ../treatment-service && npm install
   ```
3. Configure environment variables using the provided `.env` files

### Starting the Services
Run each service in a separate terminal:

```bash
# Authentication Service (Port 3001)
cd authentication-service
npm start

# Patient Registration Service (Port 3002)
cd patient-service
npm start

# Treatment and Referral Service (Port 3003)
cd treatment-service
npm start
```

## Testing with Postman

We have created a comprehensive Postman collection to test the entire system workflow. The collection includes:

1. **User Authentication**
   - Admin Registration/Login
   - Registration Clerk Registration/Login
   - Doctor Registration/Login

2. **Patient Management**
   - Register Patient (as Clerk)
   - Get Patient Details

3. **Treatment Workflow**
   - Create Treatment (as Doctor)
   - Create Referral (as Doctor)
   - Get Patient Treatments
   - Get Patient Referrals

### Testing Instructions
1. Import the `MediConnect.postman_collection.json` file into Postman
2. Run requests in sequence to test the complete workflow
3. Use the standardized test credentials:
   - Admin: `admintest` / `Admin123`
   - Clerk: `clerktest` / `Clerk123`
   - Doctor: `doctortest` / `Doctor123`

### Troubleshooting Tips
- For database management, connect to MongoDB Atlas
- To reset test data, clear the users collection in the authentication database
- Use pre-request scripts to handle existing users automatically

## System Requirements

The MediConnect system implements role-based access control:
- **Registration clerks** can register patients
- **Doctors** can create treatments and referrals
- **Admins** can manage user accounts
- **All authenticated users** can view patient data based on their role permissions

## Development Status
- All three microservices are functional and communicate with each other
- Comprehensive test workflow demonstrates the complete system functionality
- Patient ID generation is working correctly
- Role-based access control is implemented effectively

## Next Steps
- Developing a frontend application
- Implementing comprehensive logging
- Enhancing error handling
- Setting up continuous integration/deployment pipelines
