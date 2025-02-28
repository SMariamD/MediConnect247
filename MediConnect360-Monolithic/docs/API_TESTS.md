# 📌 API Testing with Postman

This document contains API test results with screenshots to demonstrate the working of different endpoints in Postman.

## 1. User Registration
Admin Registration.
Admin can register and login to the system.

![User Registration](postman-tests/Admin-registration.png)

only Admin can register other new users to the system with different roles and to the specific deparments.

Clerk Registration: (Admin Athentication token)
![User Registration](postman-tests/Clerk-registration.png)

Doctor Registration (Admin Athentication token)
![User Registration](postman-tests/Doctor-registration.png)

Nurse Registration (Admin Athentication token)
![User Registration](postman-tests/Nurse-registration.png)

Paramedic Registration (Admin Athentication token)
![User Registration](postman-tests/Paramedic-registration.png)

## 2. User Login

After registering, users can login into the system with their credentials like Email and Password.

Admin Login
![User Login](postman-tests/Admin-login.png)

Clerk Login
![User Login](postman-tests/Clerk-login.png)

Doctor Login
![User Login](postman-tests/Doctor-login.png)

Nurse Login
![User Login](postman-tests/Nurse-login.png)

Paramedic Login
![User Login](postman-tests/Paramedic-login.png)

## 3. Patient Registration

Only the registration clerk can register a patient into the system.

Patient Registration
![Patient Registration](postman-tests/Patient-registration.png)

Get registered patient details by ID (Only accessed to Doctor, Nurse, Paramedic)
![Patient Registration](postman-tests/Get-patient-details-by-ID.png)

Get all registered patients details (Only accessed to Clerk and Admin)
![Patient Registration](postman-tests/Get-all-patient-details.png)

## 4. Refer a patient

A doctor can refer patients to various services

![Refer a patient](postman-tests/Create-patient-referral.png)

Doctor and Nurse get details of a referred patient by ID
![Refer a patient](postman-tests/Get-patient-referral-details-by-ID.png)

Doctor and Nurse can update the referral status of a patient
![Refer a patient](postman-tests/Update-referral-status.png)

Doctor and Nurse can see the referred patient by ID
![Refer a patient](postman-tests/Get-referral-details-by-ID.png)