import express from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import {
  getUsers,
  createUser,
  updateUser,
  updateUserStatus,
  resetPassword,
  deleteUser,
  getAcademicConfig,
  updateAcademicConfig,
  getAttendanceSettings,
  updateAttendanceSettings,
  getSystemSettings,
  updateSystemSettings,
  getAuditLogs,
  getSystemHealth,
  getBackupHistory,
  triggerBackup,
  restoreBackup,
  getFilesList,
  deleteFile,
  getSecuritySettings,
  updateSecuritySettings
} from '../controllers/admin.js';

const router = express.Router();

// Apply auth protection to all routes in this router
router.use(protect);
router.use(authorize('admin'));

// User Management
router.get('/users', getUsers);
router.post('/users', createUser);
router.put('/users/:id', updateUser);
router.put('/users/:id/status', updateUserStatus);
router.post('/users/:id/reset-password', resetPassword);
router.delete('/users/:id', deleteUser);

// Academic Configuration
router.get('/academic-config', getAcademicConfig);
router.put('/academic-config', updateAcademicConfig);

// Attendance Settings
router.get('/attendance-settings', getAttendanceSettings);
router.put('/attendance-settings', updateAttendanceSettings);

// System Settings
router.get('/system-settings', getSystemSettings);
router.put('/system-settings', updateSystemSettings);

// Audit Logs
router.get('/audit-logs', getAuditLogs);

// System Health
router.get('/health', getSystemHealth);

// Backup & Recovery
router.get('/backups', getBackupHistory);
router.post('/backups/trigger', triggerBackup);
router.post('/backups/restore', restoreBackup);

// File Management
router.get('/files', getFilesList);
router.delete('/files/:filename', deleteFile);

// Security Settings
router.get('/security-settings', getSecuritySettings);
router.put('/security-settings', updateSecuritySettings);

export default router;
