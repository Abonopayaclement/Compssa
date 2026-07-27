import express from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { 
  getMyCourses, 
  getClassStudents, 
  getCourseLecturers, 
  getCourseTimetable,
  updateLecturerStatus
} from '../controllers/courseRep.js';

const router = express.Router();

// Apply auth protection to all routes in this router
router.use(protect);
router.use(authorize('course_rep'));

router.get('/courses', getMyCourses);
router.get('/students', getClassStudents);
router.get('/lecturers', getCourseLecturers);
router.get('/timetable', getCourseTimetable);
router.put('/timetable/:slotId/status', updateLecturerStatus);

export default router;
