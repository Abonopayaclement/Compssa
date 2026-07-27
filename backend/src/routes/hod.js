import express from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  getDepartmentStats,
  getFacultyWorkload,
  allocateCourse,
  getCurriculum,
  createCourse,
  getCohortList,
  getAcademicMonitoring,
  getTimetableAudits,
  approveTimetableUpdate,
  getAnnouncements,
  createAnnouncement,
  togglePinAnnouncement,
  deleteAnnouncement,
  getCourseRegistrations,
  updateUserStatus,
  deleteUserAccount,
  getSpecializationGroups,
  createSpecializationGroup,
  deleteSpecializationGroup,
  updateLecturerProfile
} from '../controllers/hod.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const settingsFilePath = path.join(__dirname, '../config/system_settings.json');

const getSystemSettings = () => {
  try {
    if (fs.existsSync(settingsFilePath)) {
      return JSON.parse(fs.readFileSync(settingsFilePath, 'utf8'));
    }
  } catch (err) {
    console.error('Failed to read settings file:', err);
  }
  return { activeSemester: '1st Semester' };
};

const saveSystemSettings = (settings) => {
  try {
    const dir = path.dirname(settingsFilePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(settingsFilePath, JSON.stringify(settings, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Failed to write settings file:', err);
    return false;
  }
};

const router = express.Router();

// Apply auth protection to all routes in this router
router.use(protect);
router.use(authorize('hod'));

router.get('/stats', getDepartmentStats);
router.get('/lecturers', getFacultyWorkload);
router.post('/allocate', allocateCourse);
router.get('/courses', getCurriculum);
router.post('/courses', createCourse);
router.get('/students', getCohortList);
router.get('/academic', getAcademicMonitoring);
router.get('/timetable', getTimetableAudits);
router.post('/timetable/approve', approveTimetableUpdate);
router.get('/course-registrations', getCourseRegistrations);

router.get('/settings', (req, res) => {
  return res.status(200).json({ status: 'success', data: getSystemSettings() });
});

router.post('/settings', (req, res) => {
  const { activeSemester } = req.body;
  if (!activeSemester || (activeSemester !== '1st Semester' && activeSemester !== '2nd Semester')) {
    return res.status(400).json({ status: 'error', message: 'Invalid activeSemester. Must be "1st Semester" or "2nd Semester".' });
  }
  const settings = getSystemSettings();
  settings.activeSemester = activeSemester;
  if (saveSystemSettings(settings)) {
    return res.status(200).json({ status: 'success', message: `Active registration semester successfully changed to ${activeSemester}.`, data: settings });
  }
  return res.status(500).json({ status: 'error', message: 'Failed to save settings.' });
});

router.get('/specializations', getSpecializationGroups);
router.post('/specializations', createSpecializationGroup);
router.delete('/specializations/:id', deleteSpecializationGroup);
router.put('/lecturers/:lecturerId/profile', updateLecturerProfile);

router.put('/users/:userId/status', updateUserStatus);
router.delete('/users/:userId', deleteUserAccount);

// Announcements routes
router.get('/announcements', getAnnouncements);
router.post('/announcements', createAnnouncement);
router.put('/announcements/:id/pin', togglePinAnnouncement);
router.delete('/announcements/:id', deleteAnnouncement);

export default router;
