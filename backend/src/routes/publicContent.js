import express from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import {
  getPublicContent,
  getAdminContent,
  updateDepartmentInfo,
  createEntity,
  updateEntity,
  deleteEntity,
  togglePublishEntity,
  registerForEvent,
  likeGalleryItem
} from '../controllers/publicContent.js';

const router = express.Router();

// Public endpoints
router.get('/', getPublicContent);
router.post('/events/:id/register', registerForEvent);
router.post('/gallery/:id/like', likeGalleryItem);

// Protected endpoints for administrators only
router.get('/admin', protect, authorize('admin'), getAdminContent);
router.put('/department', protect, authorize('admin'), updateDepartmentInfo);
router.post('/:entity', protect, authorize('admin'), createEntity);
router.put('/:entity/:id', protect, authorize('admin'), updateEntity);
router.delete('/:entity/:id', protect, authorize('admin'), deleteEntity);
router.post('/:entity/:id/toggle-publish', protect, authorize('admin'), togglePublishEntity);

export default router;
