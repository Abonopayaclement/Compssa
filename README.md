# COMPSSA Digital Platform (Kumasi Technical University - KsTU)

Welcome to the official documentation for the **COMPSSA Digital Platform** — the central digital hub for the Computer Science Department at Kumasi Technical University (KsTU). 

This platform serves as a modern, full-stack website and portal designed to streamline academic scheduling, attendance tracking, result management, notice dissemination, and user administration within the department.

---

## 📖 Project Overview
The COMPSSA Digital Platform is built to bridge the gap between students, lecturers, course representatives, and the Head of Department (HOD). It replaces paper-based workflows, physical noticeboards, manual grade calculations, and legacy tracking systems with a single, role-based, real-time web application.

---

## ✨ Features

### 1. Public Website
- **Landing Hub:** Beautiful, responsive home page featuring recent announcements, upcoming events, and departmental highlights.
- **Academic Programs:** Showcases available programs, courses, and syllabus frameworks.
- **Staff Directory:** Detailed roster of computer science lecturers, profiles, research specialties, and contact info.
- **Gallery & Student Life:** Visual portfolio highlighting workshops, seminars, and campus life.

### 2. Secure Authentication
- **Role-Based Access Control (RBAC):** Strict permissions dividing Student, Lecturer, HOD, and System Administrator roles.
- **JWT Authorization:** Secured stateful sessions using signed JSON Web Tokens stored securely in the browser.
- **Shortcut Portal Login:** Fixed portal login shortcuts for rapid demonstration and access.

### 3. Student Dashboard
- **Personalized Portal:** Provides student-specific stats, announcements, GPA tracking, and notices.
- **Academic Report Cards:** View continuous assessments (CA), final exams scores, grade letters, and GPA.
- **Timetable Integrations:** Live timetable cards detailing classroom locations and lecture hours.

### 4. Lecturer Dashboard
- **Course Rosters:** Displays lecturer-assigned courses and student enrollment lists.
- **CA & Grade Uploads:** Interface to input Continuous Assessment (CA) scores and exam marks directly.
- **Syllabus & Material Hub:** Allows uploading course slides, syllabi, notes, and archives.

### 5. Course Representative Features (Student Extension)
- **Attendance Creation:** Special panel allowing verified Course Reps to trigger time-limited attendance sessions.
- **Roster Monitoring:** View live check-in logs and export student submission rosters.

### 6. Attendance System
- **Secure Attendance Links:** Exclusively generates secure, token-protected web check-in URLs.
- **Verified Identity:** Prevents manual spoofing by requiring the student to be authenticated via their JWT.
- **GPS Coordinates Capture:** Optional geolocation validation matching students against the class boundary (e.g. 50-meter radius).
- **Time Limits & Grace Periods:** Session durations automatically mark late submissions after a 10-minute grace window.

### 7. HOD Dashboard
- **Staff Workloads:** Monitor lecturer course assignments.
- **Academic Performance Logs:** Access aggregate department grade statistics.
- **Audit Trails:** Browse chronological actions (e.g., student grade uploads, settings updates) in the department.

### 8. System Administrator Dashboard
- **User Management:** Create, edit, and delete student, lecturer, and HOD accounts.
- **System Settings:** Configure default class radius limits, grace periods, and academic year statuses.
- **System Health:** Uptime tracking, cpu load monitoring, database verification, and memory usage tracking.

### 9. Learning Resources
- **Repository Directory:** File system storage allowing students to download PDFs, source code zip files, and notes.

### 10. Results & Continuous Assessment
- **Grade Management:** Secure, automated, transaction-backed score submissions calculating total scores and grade letters.

### 11. Announcements
- **Notice Board Feed:** Target notices to `all`, `students`, or `lecturers`.

### 12. Notifications
- **Real-Time Alerts:** Alerts system highlighting attendance openings, grade releases, and schedule changes.

### 13. Timetables
- **Academic Scheduling:** Timetable grid matching days of the week, classrooms, start times, and duration.

### 14. Reports
- **Statistics Reports:** CSV or printable grid sheets for student performance, rosters, and attendance records.

### 15. Audit Logs
- **Security Logs:** Detailed tracking of security events, grade edits, and configuration resets.

---

## 👥 User Roles

1. **Student**
   - Public website access, dashboard overview, notices feed, academic records, resource downloads, and attendance check-in.

2. **Course Representative**
   - Holds all permissions of the Student role.
   - Additional extension to generate attendance sessions for their assigned class and monitor attendance submissions.

3. **Lecturer**
   - Portal access to assign coursework resources, manage syllabus uploads, register schedules, view rosters, and input students' CA and exam grades.

4. **Head of Department (HOD)**
   - Oversight of the department, course configurations, lecturer allocations, GPA aggregates, student records, audit logs, and backups.

5. **System Administrator**
   - Global portal management, database reset utilities, platform settings configuration, system health diagnostics, and full user account management.

---

## 🛠️ Technology Stack

### Frontend
- **Framework:** React.js (Vite)
- **Styling:** Tailwind CSS (HSL-tailored theme, custom responsive grid, glassmorphic accents)
- **Icons:** Lucide React

### Backend
- **Platform:** Node.js, Express.js
- **ORM:** Prisma ORM (v7.8.0)
- **File System:** Local disk upload storage via Multer

### Database
- **Engine:** MySQL (MariaDB compatible)

### Authentication
- **Protocol:** JWT (JSON Web Tokens) with Argon2/bcrypt password hashing

---

## 📂 Project Structure

```text
compssa-platform/
├── frontend/                     # React Single Page Application (SPA)
│   ├── src/
│   │   ├── assets/               # Branding and vector illustrations
│   │   ├── components/           # Reusable UI component blocks (Buttons, Inputs, Modals)
│   │   ├── contexts/             # Global contexts (AuthContext.jsx)
│   │   ├── layouts/              # Routing wrappers (PublicLayout, PortalLayout)
│   │   ├── pages/                # Public view modules and login pages
│   │   │   └── portal/           # Dashboards (Student, Lecturer, HOD, Admin)
│   │   ├── routes/               # AppRoutes mapping
│   │   ├── services/             # API services (academicService, resourceService, etc.)
│   │   ├── styles/               # Styling guidelines and global transitions
│   │   └── utils/                # Date formatting and helper validators
│   ├── vite.config.js            # Vite compiler configuration
│   └── package.json              # Frontend package dependencies
│
└── backend/                      # Node.js / Express API Service
    ├── prisma/
    │   ├── schema.prisma         # Relational database models and mapping schemas
    │   └── prisma.config.ts      # Multi-environment url reader
    ├── src/
    │   ├── config/               # Database connectors and Prisma Client initialization
    │   ├── controllers/          # Business logic handlers (auth, academics, attendance, HOD)
    │   ├── middleware/           # Auth validations, error handlers, and uploads config
    │   ├── models/               # Profile models and User models mapping
    │   ├── routes/               # Express routes and endpoints
    │   ├── services/             # File storage and upload services
    │   ├── seed.js               # Database seeder script
    │   └── server.js             # API server entrypoint
    ├── uploads/                  # Learning resources local storage uploads directory
    ├── .env                      # Connection properties configuration file
    └── package.json              # Backend package configuration
```

---

## 🔄 System Workflow

1. **Accessing the Portal:**
   - Users browse public departmental information on the website.
   - Click "Portal Login" to navigate to the Authentication module.
2. **Identity Verification & Session Issuance:**
   - Credentials (email/password) are validated.
   - Upon matching, the server returns a signed JWT containing user properties, role, and profile identifiers.
   - The React client saves the token to storage and configures authentication state.
3. **Role-Based Routing:**
   - `AppRoutes.jsx` interceptors read the user's role from context and direct them to their designated dashboard:
     - `student` -> `/portal/student`
     - `lecturer` -> `/portal/lecturer`
     - `hod` -> `/portal/hod`
     - `admin` -> `/portal/admin`
4. **Data Synchronization:**
   - Active dashboards communicate with the REST API using specialized services (`academicService`, `resourceService`), passing the JWT in the `Authorization: Bearer <TOKEN>` header.

---

## 📍 Attendance Workflow (Secure Links)

```mermaid
sequenceDiagram
    autonumber
    actor CR as Course Representative
    actor S as Student
    participant API as Backend API
    participant DB as MySQL DB

    CR->>API: POST /api/attendance/sessions (Create Session)
    API->>DB: Save session with unique 16-byte token
    API-->>CR: Return session details and unique Token
    CR->>S: Share Attendance Link (e.g. /attendance/check-in?token=TOKEN)
    S->>API: GET /api/attendance/sessions/token/:token (Load link details)
    API-->>S: Return Course, Time boundaries, GPS requirement
    S->>API: POST /api/attendance/submit (Submit Token + GPS coords)
    Note over API: Verify student identity via active JWT.<br/>Verify session is active & not expired.<br/>Verify GPS coords match class radius.
    API->>DB: Log attendance record (Present/Late)
    API-->>S: Return success check-in message
```

1. **Generation:** Course Rep creates an attendance session by specifying course, duration, and optional GPS boundaries.
2. **Tokenization:** System generates a unique 16-byte cryptographically secure token, saving it to `attendance_sessions` table.
3. **Distribution:** Course Rep shares the link containing the token parameter.
4. **Submission:** Student clicks the link. If not authenticated, they are prompted to login first.
5. **Validation:** System checks:
   - Session duration is active and not expired.
   - Student's logged-in profile exists.
   - Student hasn't already submitted attendance for this session.
   - Student's GPS coordinates are within the configured class radius (if GPS is required).
6. **Registration:** System records the student status as `Present` (or `Late` after the 10-minute grace window) and prevents duplicate checks.

---

## ⚙️ Installation Guide

### Prerequisites
- **Node.js** (v18+)
- **MySQL Database Engine** (v8.0+ or MariaDB v10.4+)

### 1. Clone the Repository
```bash
git clone https://github.com/your-org/compssa-digital-platform.git
cd compssa-digital-platform
```

### 2. Configure Environment Variables
Create a `.env` file in the `backend/` directory:
```env
PORT=5000
DATABASE_URL="mysql://root:@127.0.0.1:3306/compssa_kstu_db"
JWT_SECRET="your_secure_jwt_secret_phrase"
JWT_EXPIRE="24h"
```

### 3. Install Dependencies
```bash
# Install frontend packages
cd frontend
npm install

# Install backend packages
cd ../backend
npm install
```

### 4. Database Setup & Migrations
Synchronize your MySQL database tables using Prisma:
```bash
npx prisma db push --force-reset
```

### 5. Seed Default Database Records
Seed the database with academic programs, mock classes, and default portal users:
```bash
node src/seed.js
```

### 6. Start the Applications
```bash
# Run backend server (from backend/ directory)
npm run dev

# Run frontend client (from frontend/ directory)
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 🔑 Environment Variables

| Variable Name | Description | Default / Example Value | Required |
|---|---|---|---|
| `PORT` | Local port for the Express API server | `5000` | Yes |
| `DATABASE_URL` | MySQL connection string for the database | `mysql://root:@127.0.0.1:3306/compssa_kstu_db` | Yes |
| `JWT_SECRET` | Secret key used to sign Auth tokens | `compssa_kstu_jwt_secret_key` | Yes |
| `JWT_EXPIRE` | Expiry duration for authentication sessions | `24h` | Yes |

---

## 🛣️ API Overview

### Authentication Module
- `POST /api/auth/register` - Create student or lecturer accounts.
- `POST /api/auth/login` - Authenticate users and return signed JWT.
- `GET /api/auth/me` - Retrieve current logged-in user profile.

### Attendance Module
- `POST /api/attendance/sessions` - Generate new attendance session (Course Rep).
- `GET /api/attendance/sessions` - Retrieve rep-created sessions history.
- `GET /api/attendance/sessions/token/:token` - View public details of check-in session.
- `POST /api/attendance/submit` - Log check-in using unique token.
- `GET /api/attendance/history` - Fetch student attendance logs.

### Academics Module
- `GET /api/academics/student/:id` - Fetch student results and GPA summary.
- `GET /api/academics/lecturer/courses` - Fetch course assignments for lecturer.
- `POST /api/academics/scores` - Upload and update continuous assessment grades.

### Learning Resources Module
- `GET /api/resources` - Browse resources by course.
- `POST /api/resources/upload` - Upload notes, syllabus, or codes.
- `GET /api/resources/download/:id` - Download file from server storage.

---

## 🔒 Security Measures

- **JWT Verification:** Authentication checks inspect JWT tokens on every protected HTTP call, validating token signature and expiration.
- **Role Permissions (RBAC):** Middleware locks routes to authorized roles only (e.g. only HODs can retrieve audit logs).
- **Password Encryption:** Passwords are fully hashed using salt algorithms, preventing database credential compromise.
- **SQL Injection Prevention:** Safe query execution through Prisma ORM parameter binding.
- **Duplicate Prevention:** Unique relational constraints prevent double grading or double attendance check-ins.

---

## 🏆 Completed Development Phases

- **Phase 1 – Project Foundation:** Establish project boundaries, layout guidelines, and asset paths.
- **Phase 2 – Public Website:** Homepage, programs, gallery, and staff directory views.
- **Phase 3 – Authentication & Access:** JWT authentication pipeline, role authorizations, and layout guards.
- **Phase 4 – Student Dashboard:** Personal calendar, notifications view, and GPA logs.
- **Phase 5 – Lecturer Dashboard:** Course assignments, syllabus upload, and grade entry.
- **Phase 6 – Course Rep Extensions:** Special features setup enabling rep portal check-ins.
- **Phase 7 – Attendance System:** secure Attendance Links integration with distance boundary checking.
- **Phase 8 – HOD Dashboard:** Staff activity, academics summary, backups, and audits.
- **Phase 9 – System Administrator Dashboard:** Database reset tools, health diagnostics, and user edits.

---

## 🚀 Future Roadmap

- **React Native Mobile App:** Dedicated iOS/Android applications for real-time mobile push notifications.
- **AI Chatbot Assistant:** Context-aware assistant helping students query lecture files, exam status, and classroom locations.
- **Inter-University Collaboration Portal:** Federated identity sharing allowing remote research collaboration across technical universities in Ghana.

---

## 🤝 Contributing Guide

1. Fork the project repository.
2. Create your Feature Branch: `git checkout -b feature/AmazingFeature`.
3. Commit your changes: `git commit -m 'Add some AmazingFeature'`.
4. Push to the branch: `git push origin feature/AmazingFeature`.
5. Open a Pull Request for code review.

---

## 📄 License
All Rights Reserved. © 2026 Kumasi Technical University (KsTU) Department of Computer Science.

---

## ✍️ Credits
- **Project Owner:** Department of Computer Science, KsTU.
- **Lead Contributors:** COMPSSA Academic and Development Committee.
- **Powered by:** Google DeepMind Team - Advanced Agentic Coding.

---

## 🔑 Pre-seeded Portal Credentials (MySQL Database)

All pre-seeded accounts have the same default password: **123**

| Role | Name | Email Address | Password | ID / Index |
| :--- | :--- | :--- | :--- | :--- |
| **System Administrator** | Mock Admin | `admin@kstu.edu.gh` | `123` | `EMP-ADMIN-001` |
| **Head of Department (HOD)** | Mock HOD | `hod@kstu.edu.gh` | `123` | `EMP-HOD-001` |
| **Lecturer (Programming)** | Prof. Kwabena Boateng | `k.boateng@kstu.edu.gh` | `123` | `EMP-LECT-001` |
| **Lecturer (AI & ML)** | Dr. Ama Serwaa | `a.serwaa@kstu.edu.gh` | `123` | `EMP-LECT-002` |
| **Lecturer (Data Science)** | Prof. Emmanuel Osei | `e.osei@kstu.edu.gh` | `123` | `EMP-LECT-003` |


| **B.Tech Level 100 Student** | Random seeded student | `student_btc-2026-101@kstu.edu.gh` | `123` | `BTC-2026-101` |
| **B.Tech Level 100 Course Rep** | Student 10 (Promoted) | `student_btc-2026-110@kstu.edu.gh` | `123` | `BTC-2026-110` |
| **B.Tech Level 200 Student** | Random seeded student | `student_btc-2026-201@kstu.edu.gh` | `123` | `BTC-2026-201` |
| **B.Tech Level 300 Student** | Random seeded student | `student_btc-2026-301@kstu.edu.gh` | `123` | `BTC-2026-301` |
| **B.Tech Level 400 Student** | Random seeded student | `student_btc-2026-401@kstu.edu.gh` | `123` | `BTC-2026-401` |
| **Artificial Intelligence L-100 Student** | Random seeded student | `student_ai-2026-101@kstu.edu.gh` | `123` | `AI-2026-101` |
| **HND Computer Science L-100 Student** | Random seeded student | `student_hnd-2026-101@kstu.edu.gh` | `123` | `HND-2026-101` |
| **Dip. Hardware & Networking L-100 Student** | Random seeded student | `student_dhn-2026-101@kstu.edu.gh` | `123` | `DHN-2026-101` |
| **Dip. Information Tech L-100 Student** | Random seeded student | `student_dit-2026-101@kstu.edu.gh` | `123` | `DIT-2026-101` |

*(Note: There are exactly 150 students in total, following the pattern `student_<programme_prefix>-2026-<level><student_index>@kstu.edu.gh` where `student_index` goes from `01` to `10`. Student number `10` of each cohort level is promoted to Course Representative.)*
