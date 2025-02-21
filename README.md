# **MediConnect-360**

A Hospital Management System for a tertiary care hospital serving approximately 2000 patients daily.

## **Project Overview**

MediConnect-360 is designed to manage hospital operations efficiently. The system includes user authentication, patient registration, ward admissions, diagnostic lab registrations, and treatment tracking. It integrates with health regulatory bodies, government systems, and medical universities for research and audits.

## **Key Features**

✅ **User Authentication** – Role-based access control for clerks, doctors, nurses, and paramedics.

✅ **Patient Registration** – Only clerks can register patients at different service points.

✅ **Ward Admissions** – Inpatients' vitals are automatically transferred from connected devices.

✅ **Diagnostics Integration** – Automatic import of pathology and radiology results via API from diagnostic services.

✅ **Patient Treatment & Referrals** – Doctors can record diagnoses, prescribe medicines, and refer patients to different hospital services.

## **Installation & Setup**

### **1. Clone the Repository**

```sh
git clone https://github.com/fiyicodes/MediConnect-360.git
cd MediConnect-360/backend
```

### **2. Install Dependencies**

Run the following command inside the backend/ folder:

```sh
npm install
```

### **3.Set Up Environment Variables**

Create a .env file inside the backend/ folder and configure necessary variables like:

```sh
PORT=5000
MONGO_URI=mongodb://localhost:27017/mediconnect
JWT_SECRET=your_secret_key
```

### **4.Run the Server**

Navigate to the src folder and start the server:

```sh
cd src
node server.js
```

The backend server should now be running at http://localhost:5000

You can also find API documentation for the MediConnect360 Backend system at:
```sh
http://localhost:5000/swagger.json
```
and
```sh
http://localhost:5000/api-docs/
```