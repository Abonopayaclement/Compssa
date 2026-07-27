import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

async function initDb() {
  const host = process.env.DB_HOST || '127.0.0.1';
  const user = process.env.DB_USER || 'root';
  const password = process.env.DB_PASSWORD || '';
  const database = process.env.DB_NAME || 'compssa_kstu_db';

  try {
    console.log('Connecting to MySQL server...');
    const connection = await mysql.createConnection({ host, user, password });
    
    console.log(`Creating database ${database} if not exists...`);
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${database};`);
    await connection.end();

    console.log(`Connecting to database ${database}...`);
    const dbConnection = await mysql.createConnection({ host, user, password, database });

    // Disable Foreign Key checks for clean dropping
    await dbConnection.query('SET FOREIGN_KEY_CHECKS = 0');
    
    console.log('Dropping existing tables to clean state...');
    await dbConnection.query('DROP TABLE IF EXISTS attendance_audit_logs');
    await dbConnection.query('DROP TABLE IF EXISTS qr_sessions');
    await dbConnection.query('DROP TABLE IF EXISTS student_attendance');
    await dbConnection.query('DROP TABLE IF EXISTS attendance_sessions');
    await dbConnection.query('DROP TABLE IF EXISTS announcements');
    await dbConnection.query('DROP TABLE IF EXISTS timetable');
    await dbConnection.query('DROP TABLE IF EXISTS course_assignments');
    await dbConnection.query('DROP TABLE IF EXISTS courses');
    await dbConnection.query('DROP TABLE IF EXISTS dues');
    await dbConnection.query('DROP TABLE IF EXISTS events');
    await dbConnection.query('DROP TABLE IF EXISTS users');
    
    await dbConnection.query('SET FOREIGN_KEY_CHECKS = 1');

    console.log('Creating users table...');
    await dbConnection.query(`
      CREATE TABLE users (
        id VARCHAR(30) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role ENUM('student', 'lecturer', 'hod', 'admin') NOT NULL,
        is_course_rep BOOLEAN DEFAULT FALSE NOT NULL,
        department VARCHAR(100) DEFAULT 'Computer Science',
        programme VARCHAR(100) DEFAULT 'BSc. Computer Science',
        level VARCHAR(20) DEFAULT 'L-300',
        profile_photo VARCHAR(255) DEFAULT NULL,
        status ENUM('Active', 'Inactive') DEFAULT 'Active' NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        last_login TIMESTAMP NULL DEFAULT NULL
      );
    `);

    console.log('Creating events table...');
    await dbConnection.query(`
      CREATE TABLE events (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(150) NOT NULL,
        event_date DATE NOT NULL,
        event_time VARCHAR(50) DEFAULT 'TBA',
        location VARCHAR(150) NOT NULL,
        category VARCHAR(50) DEFAULT 'General',
        description TEXT,
        created_by VARCHAR(30),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
      );
    `);

    console.log('Creating announcements table...');
    await dbConnection.query(`
      CREATE TABLE announcements (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        content TEXT NOT NULL,
        category VARCHAR(50) DEFAULT 'General',
        posted_by VARCHAR(100) NOT NULL,
        created_by VARCHAR(30) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        scheduled_for VARCHAR(50) DEFAULT NULL,
        pinned BOOLEAN DEFAULT FALSE,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
      );
    `);

    console.log('Creating courses table...');
    await dbConnection.query(`
      CREATE TABLE courses (
        code VARCHAR(30) PRIMARY KEY,
        title VARCHAR(150) NOT NULL,
        department VARCHAR(100) DEFAULT 'Computer Science'
      );
    `);

    console.log('Creating course_assignments table...');
    await dbConnection.query(`
      CREATE TABLE course_assignments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        course_code VARCHAR(30) NOT NULL,
        user_id VARCHAR(30) NOT NULL,
        role ENUM('lecturer', 'course_rep') NOT NULL,
        FOREIGN KEY (course_code) REFERENCES courses(code) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `);

    console.log('Creating timetable table...');
    await dbConnection.query(`
      CREATE TABLE timetable (
        id INT AUTO_INCREMENT PRIMARY KEY,
        course_code VARCHAR(30) NOT NULL,
        day_of_week VARCHAR(15) NOT NULL,
        start_time VARCHAR(10) NOT NULL,
        end_time VARCHAR(10) NOT NULL,
        venue VARCHAR(100) NOT NULL,
        lecturer_id VARCHAR(30) NOT NULL,
        status ENUM('upcoming', 'completed', 'postponed') DEFAULT 'upcoming' NOT NULL,
        FOREIGN KEY (course_code) REFERENCES courses(code) ON DELETE CASCADE,
        FOREIGN KEY (lecturer_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `);

    console.log('Creating attendance_sessions table...');
    await dbConnection.query(`
      CREATE TABLE attendance_sessions (
        id VARCHAR(50) PRIMARY KEY,
        course_code VARCHAR(30) NOT NULL,
        lecture_period VARCHAR(150) NOT NULL,
        start_time DATETIME NOT NULL,
        expiry_time DATETIME NOT NULL,
        created_by VARCHAR(30) NOT NULL,
        gps_lat DECIMAL(10, 8) DEFAULT NULL,
        gps_lng DECIMAL(11, 8) DEFAULT NULL,
        gps_radius INT DEFAULT 50, -- in meters
        use_qr BOOLEAN DEFAULT FALSE,
        qr_refresh_interval INT DEFAULT 10, -- in seconds
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (course_code) REFERENCES courses(code) ON DELETE CASCADE,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
      );
    `);

    console.log('Creating student_attendance table...');
    await dbConnection.query(`
      CREATE TABLE student_attendance (
        id INT AUTO_INCREMENT PRIMARY KEY,
        student_id VARCHAR(30) NOT NULL,
        course_code VARCHAR(30) NOT NULL,
        session_id VARCHAR(50) NOT NULL,
        submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        status ENUM('Present', 'Late', 'Absent') DEFAULT 'Present' NOT NULL,
        latitude DECIMAL(10, 8) DEFAULT NULL,
        longitude DECIMAL(11, 8) DEFAULT NULL,
        verification_mode VARCHAR(30) DEFAULT 'Link', -- e.g. 'Link', 'QR', 'GPS+Link'
        UNIQUE KEY unique_student_session (student_id, session_id),
        FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (course_code) REFERENCES courses(code) ON DELETE CASCADE,
        FOREIGN KEY (session_id) REFERENCES attendance_sessions(id) ON DELETE CASCADE
      );
    `);

    console.log('Creating qr_sessions table (for dynamic scanning)...');
    await dbConnection.query(`
      CREATE TABLE qr_sessions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        session_id VARCHAR(50) NOT NULL,
        qr_token VARCHAR(255) NOT NULL,
        expires_at DATETIME NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (session_id) REFERENCES attendance_sessions(id) ON DELETE CASCADE
      );
    `);

    console.log('Creating attendance_audit_logs table...');
    await dbConnection.query(`
      CREATE TABLE attendance_audit_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        action VARCHAR(100) NOT NULL,
        user_id VARCHAR(30) NOT NULL,
        details TEXT,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `);

    console.log('Seeding initial users...');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('Password123', salt);

    const seedUsers = [
      {
        id: 'COMP-2026-001',
        name: 'Mock Student',
        email: 'student@kstu.edu.gh',
        password_hash: hashedPassword,
        role: 'student',
        is_course_rep: 0,
        department: 'Computer Science',
        programme: 'BSc. Computer Science',
        level: 'L-300',
        profile_photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&h=256&fit=crop',
        status: 'Active'
      },
      {
        id: 'COMP-2026-REP',
        name: 'Mock Course Rep',
        email: 'rep@kstu.edu.gh',
        password_hash: hashedPassword,
        role: 'student',
        is_course_rep: 1,
        department: 'Computer Science',
        programme: 'BSc. Computer Science',
        level: 'L-300',
        profile_photo: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=256&h=256&fit=crop',
        status: 'Active'
      },
      {
        id: 'EMP-LECT-001',
        name: 'Mock Lecturer',
        email: 'lecturer@kstu.edu.gh',
        password_hash: hashedPassword,
        role: 'lecturer',
        is_course_rep: 0,
        department: 'Computer Science',
        programme: 'Lecturer',
        level: 'Staff',
        profile_photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=256&h=256&fit=crop',
        status: 'Active'
      },
      {
        id: 'EMP-HOD-001',
        name: 'Mock HOD',
        email: 'hod@kstu.edu.gh',
        password_hash: hashedPassword,
        role: 'hod',
        is_course_rep: 0,
        department: 'Computer Science',
        programme: 'Head of Department',
        level: 'Staff',
        profile_photo: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=256&h=256&fit=crop',
        status: 'Active'
      },
      {
        id: 'EMP-ADMIN-001',
        name: 'Mock Admin',
        email: 'admin@kstu.edu.gh',
        password_hash: hashedPassword,
        role: 'admin',
        is_course_rep: 0,
        department: 'Computer Science',
        programme: 'System Administrator',
        level: 'Staff',
        profile_photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=256&h=256&fit=crop',
        status: 'Active'
      },
      {
        id: 'COMP-2026-002',
        name: 'Jane Amoah',
        email: 'jane@kstu.edu.gh',
        password_hash: hashedPassword,
        role: 'student',
        is_course_rep: 0,
        department: 'Computer Science',
        programme: 'BSc. Computer Science',
        level: 'L-300',
        profile_photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=256&h=256&fit=crop',
        status: 'Active'
      },
      {
        id: 'COMP-2026-003',
        name: 'John Koomson',
        email: 'john@kstu.edu.gh',
        password_hash: hashedPassword,
        role: 'student',
        is_course_rep: 0,
        department: 'Computer Science',
        programme: 'BSc. Computer Science',
        level: 'L-300',
        profile_photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=256&h=256&fit=crop',
        status: 'Active'
      },
      {
        id: 'COMP-2026-004',
        name: 'Alice Osei',
        email: 'alice@kstu.edu.gh',
        password_hash: hashedPassword,
        role: 'student',
        is_course_rep: 0,
        department: 'Computer Science',
        programme: 'BSc. Computer Science',
        level: 'L-200',
        profile_photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=256&h=256&fit=crop',
        status: 'Active'
      },
      {
        id: 'COMP-2026-005',
        name: 'Emmanuel Mensah',
        email: 'mensah@kstu.edu.gh',
        password_hash: hashedPassword,
        role: 'student',
        is_course_rep: 0,
        department: 'Computer Science',
        programme: 'BSc. Computer Science',
        level: 'L-300',
        profile_photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=256&h=256&fit=crop',
        status: 'Active'
      }
    ];

    for (const u of seedUsers) {
      await dbConnection.query(
        `INSERT INTO users (id, name, email, password_hash, role, is_course_rep, department, programme, level, profile_photo, status) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [u.id, u.name, u.email, u.password_hash, u.role, u.is_course_rep, u.department, u.programme, u.level, u.profile_photo, u.status]
      );
    }
    console.log('Seeded users successfully!');

    console.log('Seeding courses...');
    const seedCourses = [
      { code: 'CS-301', title: 'Software Engineering', department: 'Computer Science' },
      { code: 'CS-303', title: 'Computer Networks', department: 'Computer Science' },
      { code: 'CS-305', title: 'Database Systems', department: 'Computer Science' },
      { code: 'CS-307', title: 'Web Application Development', department: 'Computer Science' }
    ];

    for (const c of seedCourses) {
      await dbConnection.query(
        'INSERT INTO courses (code, title, department) VALUES (?, ?, ?)',
        [c.code, c.title, c.department]
      );
    }
    console.log('Seeded courses successfully!');

    console.log('Seeding course assignments...');
    const seedAssignments = [
      { course_code: 'CS-301', user_id: 'COMP-2026-REP', role: 'course_rep' },
      { course_code: 'CS-303', user_id: 'COMP-2026-REP', role: 'course_rep' },
      { course_code: 'CS-305', user_id: 'COMP-2026-REP', role: 'course_rep' },
      { course_code: 'CS-307', user_id: 'COMP-2026-REP', role: 'course_rep' },
      { course_code: 'CS-301', user_id: 'EMP-LECT-001', role: 'lecturer' },
      { course_code: 'CS-303', user_id: 'EMP-LECT-001', role: 'lecturer' },
      { course_code: 'CS-305', user_id: 'EMP-LECT-001', role: 'lecturer' }
    ];

    for (const a of seedAssignments) {
      await dbConnection.query(
        'INSERT INTO course_assignments (course_code, user_id, role) VALUES (?, ?, ?)',
        [a.course_code, a.user_id, a.role]
      );
    }
    console.log('Seeded course assignments successfully!');

    console.log('Seeding announcements...');
    const seedAnnouncements = [
      {
        title: 'End of Semester Exams Schedule Released',
        content: 'The official timetable for the Second Semester exams has been published. All computer science students are advised to check their respective courses and venues at the department notice board or online portal. Revision week begins next week Monday.',
        category: 'Department',
        posted_by: 'Prof. K. A. Gyamfi (HOD)',
        created_by: 'EMP-HOD-001',
        scheduled_for: null,
        pinned: true
      },
      {
        title: 'Assignment 2 Submission Deadline Extended',
        content: 'Course: CS-301 Software Engineering. Please note that the deadline for submission of Assignment 2 (Class Diagram & Architecture Blueprint) has been extended to Friday, July 3rd at 11:59 PM. Upload your diagrams in PDF format via the shared course repository.',
        category: 'Course Notices',
        posted_by: 'Dr. Clement (Lecturer)',
        created_by: 'EMP-LECT-001',
        scheduled_for: null,
        pinned: false
      },
      {
        title: 'COMPSSA Annual Dinner & Awards Night',
        content: 'We are thrilled to announce this year\'s COMPSSA Dinner and Awards Night scheduled for July 12th at the SGS Auditorium. Tickets are GHS 80.00 for single and GHS 140.00 for double. Come and experience tech innovation, culture, and networking. Dress code: Academic Premium / Formal.',
        category: 'COMPSSA',
        posted_by: 'Ebenezer Asare (Treasurer)',
        created_by: 'EMP-HOD-001',
        scheduled_for: null,
        pinned: false
      }
    ];

    for (const ann of seedAnnouncements) {
      await dbConnection.query(
        `INSERT INTO announcements (title, content, category, posted_by, created_by, scheduled_for, pinned) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [ann.title, ann.content, ann.category, ann.posted_by, ann.created_by, ann.scheduled_for, ann.pinned]
      );
    }
    console.log('Seeded announcements successfully!');

    console.log('Seeding timetable slots...');
    const seedTimetable = [
      {
        course_code: 'CS-301',
        day_of_week: 'Monday',
        start_time: '10:00 AM',
        end_time: '12:00 PM',
        venue: 'B-Block Room 102',
        lecturer_id: 'EMP-LECT-001',
        status: 'upcoming'
      },
      {
        course_code: 'CS-303',
        day_of_week: 'Tuesday',
        start_time: '08:00 AM',
        end_time: '10:00 AM',
        venue: 'ICT Lab 1',
        lecturer_id: 'EMP-LECT-001',
        status: 'upcoming'
      },
      {
        course_code: 'CS-305',
        day_of_week: 'Wednesday',
        start_time: '01:00 PM',
        end_time: '03:00 PM',
        venue: 'SGS Auditorium',
        lecturer_id: 'EMP-LECT-001',
        status: 'upcoming'
      },
      {
        course_code: 'CS-307',
        day_of_week: 'Thursday',
        start_time: '10:00 AM',
        end_time: '12:00 PM',
        venue: 'B-Block Room 204',
        lecturer_id: 'EMP-LECT-001',
        status: 'postponed'
      }
    ];

    for (const t of seedTimetable) {
      await dbConnection.query(
        `INSERT INTO timetable (course_code, day_of_week, start_time, end_time, venue, lecturer_id, status) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [t.course_code, t.day_of_week, t.start_time, t.end_time, t.venue, t.lecturer_id, t.status]
      );
    }
    console.log('Seeded timetable successfully!');

    // ==========================================
    // SEED HISTORICAL SESSIONS & ATTENDANCE LOGS
    // ==========================================
    console.log('Seeding past attendance sessions...');
    const pastSessions = [
      { id: 'sess-past-1', course_code: 'CS-301', lecture_period: 'Week 1: Introduction to Software Eng', start: '2026-06-01 10:00:00', end: '2026-06-01 10:30:00' },
      { id: 'sess-past-2', course_code: 'CS-301', lecture_period: 'Week 2: Requirements Analysis', start: '2026-06-08 10:00:00', end: '2026-06-08 10:15:00' },
      { id: 'sess-past-3', course_code: 'CS-301', lecture_period: 'Week 3: UML Modelling', start: '2026-06-15 10:00:00', end: '2026-06-15 10:15:00' },
      { id: 'sess-past-4', course_code: 'CS-303', lecture_period: 'Week 1: Physical Layer Protocols', start: '2026-06-02 08:00:00', end: '2026-06-02 08:20:00' },
      { id: 'sess-past-5', course_code: 'CS-303', lecture_period: 'Week 2: OSI & TCP/IP models', start: '2026-06-09 08:00:00', end: '2026-06-09 08:15:00' },
      { id: 'sess-past-6', course_code: 'CS-305', lecture_period: 'Week 1: Relational Schema Design', start: '2026-06-03 13:00:00', end: '2026-06-03 13:30:00' },
      { id: 'sess-past-7', course_code: 'CS-305', lecture_period: 'Week 2: ER Diagrams to Tables', start: '2026-06-10 13:00:00', end: '2026-06-10 13:15:00' }
    ];

    for (const ps of pastSessions) {
      await dbConnection.query(
        `INSERT INTO attendance_sessions (id, course_code, lecture_period, start_time, expiry_time, created_by, gps_lat, gps_lng) 
         VALUES (?, ?, ?, ?, ?, 'COMP-2026-REP', 6.6978, -1.6163)`,
        [ps.id, ps.course_code, ps.lecture_period, ps.start, ps.end]
      );
    }

    console.log('Seeding past student attendance records...');
    const pastAttendance = [
      // Mock Student (COMP-2026-001) - Present, Late, Absent logs
      { student_id: 'COMP-2026-001', course: 'CS-301', session: 'sess-past-1', status: 'Present', time: '2026-06-01 10:05:00', lat: 6.6978, lng: -1.6163 },
      { student_id: 'COMP-2026-001', course: 'CS-301', session: 'sess-past-2', status: 'Late', time: '2026-06-08 10:13:00', lat: 6.6979, lng: -1.6164 },
      // sess-past-3 is skipped (Absent)
      { student_id: 'COMP-2026-001', course: 'CS-303', session: 'sess-past-4', status: 'Present', time: '2026-06-02 08:04:00', lat: 6.6978, lng: -1.6163 },
      { student_id: 'COMP-2026-001', course: 'CS-303', session: 'sess-past-5', status: 'Present', time: '2026-06-09 08:07:00', lat: 6.6977, lng: -1.6162 },
      { student_id: 'COMP-2026-001', course: 'CS-305', session: 'sess-past-6', status: 'Present', time: '2026-06-03 13:02:00', lat: 6.6978, lng: -1.6163 },
      { student_id: 'COMP-2026-001', course: 'CS-305', session: 'sess-past-7', status: 'Late', time: '2026-06-10 13:14:00', lat: 6.6980, lng: -1.6165 },

      // Jane Amoah (COMP-2026-002) - All present
      { student_id: 'COMP-2026-002', course: 'CS-301', session: 'sess-past-1', status: 'Present', time: '2026-06-01 10:04:00', lat: 6.6978, lng: -1.6163 },
      { student_id: 'COMP-2026-002', course: 'CS-301', session: 'sess-past-2', status: 'Present', time: '2026-06-08 10:05:00', lat: 6.6978, lng: -1.6163 },
      { student_id: 'COMP-2026-002', course: 'CS-301', session: 'sess-past-3', status: 'Present', time: '2026-06-15 10:08:00', lat: 6.6978, lng: -1.6163 },
      { student_id: 'COMP-2026-002', course: 'CS-303', session: 'sess-past-4', status: 'Present', time: '2026-06-02 08:03:00', lat: 6.6978, lng: -1.6163 },
      { student_id: 'COMP-2026-002', course: 'CS-305', session: 'sess-past-6', status: 'Present', time: '2026-06-03 13:10:00', lat: 6.6978, lng: -1.6163 }
    ];

    for (const pa of pastAttendance) {
      await dbConnection.query(
        `INSERT INTO student_attendance (student_id, course_code, session_id, status, submitted_at, latitude, longitude, verification_mode) 
         VALUES (?, ?, ?, ?, ?, ?, ?, 'GPS+Link')`,
        [pa.student_id, pa.course, pa.session, pa.status, pa.time, pa.lat, pa.lng]
      );
    }
    console.log('Seeded past student attendance records successfully!');

    // Seed Audit Logs
    console.log('Seeding initial audit logs...');
    await dbConnection.query(
      `INSERT INTO attendance_audit_logs (action, user_id, details) 
       VALUES ('SYSTEM_INIT', 'COMP-2026-REP', 'Database tables dropped, created and seeded with new Advanced Attendance Schema.')`
    );

    await dbConnection.end();
    console.log('Database initialization completed successfully with new advanced schema!');
  } catch (error) {
    console.error('Database initialization failed:', error);
    process.exit(1);
  }
}

initDb();
