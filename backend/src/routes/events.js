import express from 'express';
import { getEvents, createEvent } from '../controllers/events.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public: view events
router.get('/', getEvents);

// Protected: only admin or HODs can schedule events
router.post('/', protect, authorize('admin', 'hod'), createEvent);

export default router;
