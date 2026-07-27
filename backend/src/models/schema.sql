-- =======================================================
-- COMPSSA Digital Platform MySQL Database Schema (Phase 9)
-- =======================================================

CREATE DATABASE IF NOT EXISTS compssa_kstu_db;
USE compssa_kstu_db;

-- 1. Users Table (Handles Students, Lecturers, HODs, and Admins)
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(30) PRIMARY KEY, -- e.g., COMP-2026-001 or EMP-101
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('student', 'lecturer', 'hod', 'admin') DEFAULT 'student' NOT NULL,
  is_course_rep BOOLEAN DEFAULT FALSE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. Events Table (Managed by HODs and Admins)
CREATE TABLE IF NOT EXISTS events (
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

-- 3. Initial Seed Data
INSERT INTO users (id, name, email, password_hash, role, is_course_rep) VALUES 
('COMP-2026-001', 'Mock Student', 'student@kstu.edu.gh', '$2a$10$xyzMockHash...', 'student', FALSE),
('EMP-LECT-001', 'Mock Lecturer', 'lecturer@kstu.edu.gh', '$2a$10$xyzMockHash...', 'lecturer', FALSE),
('EMP-HOD-001', 'Mock HOD', 'hod@kstu.edu.gh', '$2a$10$xyzMockHash...', 'hod', FALSE),
('EMP-ADMIN-001', 'Mock Admin', 'admin@kstu.edu.gh', '$2a$10$xyzMockHash...', 'admin', FALSE)
ON DUPLICATE KEY UPDATE id=id;
