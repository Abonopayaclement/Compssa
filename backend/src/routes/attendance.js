import express from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import {
  generateSession,
  getActiveCourseSession,
  getRepSessions,
  getSessionDetailsByToken,
  submitAttendance,
  submitExcuseRequest,
  getExcuseRequests,
  respondExcuseRequest,
  getLecturerSessionSummaries,
  getSessionAttendanceList,
  getRepSessionRoster,
  getStudentAttendanceHistory,
  getStudentAttendanceStats,
  updateSessionRecords
} from '../controllers/attendance.js';

const router = express.Router();

// Public Routes (Students check-in using unique session token)
router.get('/sessions/token/:token', getSessionDetailsByToken);
router.post('/submit', protect, submitAttendance);

// Active Session Check by Course Code
router.get('/sessions/active/:courseCode', protect, getActiveCourseSession);

// Student Personal Log Routes
router.get('/history', protect, authorize('student', 'course_rep'), getStudentAttendanceHistory);
router.get('/stats', protect, authorize('student', 'course_rep'), getStudentAttendanceStats);

// Course Representative Protected Routes
router.post('/sessions', protect, authorize('course_rep'), generateSession);
router.get('/sessions', protect, authorize('course_rep'), getRepSessions);
router.get('/sessions/details/:sessionId/roster', protect, authorize('course_rep'), getRepSessionRoster);

// Excuse Request Routes
router.post('/excuse-request', protect, submitExcuseRequest);
router.get('/excuse-requests/:courseCode', protect, authorize('lecturer', 'hod', 'admin'), getExcuseRequests);
router.put('/excuse-requests/:id/respond', protect, authorize('lecturer', 'hod', 'admin'), respondExcuseRequest);

// Lecturer Protected Routes
router.post('/lecturer/sessions', protect, authorize('lecturer', 'admin'), generateSession);
router.get('/lecturer/sessions', protect, authorize('lecturer', 'hod', 'admin'), getLecturerSessionSummaries);
router.get('/lecturer/sessions/:sessionId', protect, authorize('lecturer', 'hod', 'admin'), getSessionAttendanceList);
router.post('/lecturer/sessions/:sessionId/records', protect, authorize('lecturer', 'hod', 'admin'), updateSessionRecords);

export default router;
