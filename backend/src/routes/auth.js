import express from 'express';
import multer from 'multer';
import path from 'path';
import { login, getProfile, requestPasswordReset, register, uploadProfilePhoto, updateProfileDetails } from '../controllers/auth.js';
import { protect } from '../middleware/authMiddleware.js';
import { storageService } from '../services/storageService.js';

const router = express.Router();

// Multer storage for profile photos
const photoStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = storageService.getFilePath('').replace(/[/\\]$/, '');
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'profile-' + uniqueSuffix + ext);
  }
});

const uploadPhoto = multer({
  storage: photoStorage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB limit
  fileFilter: (req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.webp'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid image type. Only JPG, JPEG, PNG, and WEBP are allowed.'));
    }
  }
});

// Public routes
router.post('/login', login);
router.post('/register', register);
router.post('/reset-password', requestPasswordReset);

// Protected routes
router.get('/profile', protect, getProfile);
router.post('/profile-photo', protect, uploadPhoto.single('photo'), uploadProfilePhoto);
router.put('/profile', protect, updateProfileDetails);

export default router;
