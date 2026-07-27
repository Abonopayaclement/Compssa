import express from 'express';
import { prisma } from '../config/prisma.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Retrieve all notifications for the authenticated user
router.get('/', protect, async (req, res, next) => {
  try {
    const userId = req.user.id;

    const notifications = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });

    return res.status(200).json({
      status: 'success',
      data: notifications
    });
  } catch (error) {
    next(error);
  }
});

// Mark a single notification as read
router.patch('/:id/read', protect, async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const notification = await prisma.notification.findFirst({
      where: { id: parseInt(id), userId }
    });

    if (!notification) {
      return res.status(404).json({ status: 'error', message: 'Notification not found' });
    }

    const updatedNotification = await prisma.notification.update({
      where: { id: notification.id },
      data: { read: true }
    });

    return res.status(200).json({
      status: 'success',
      message: 'Notification marked as read',
      data: updatedNotification
    });
  } catch (error) {
    next(error);
  }
});

// Mark all notifications as read
router.post('/mark-all-read', protect, async (req, res, next) => {
  try {
    const userId = req.user.id;

    await prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true }
    });

    return res.status(200).json({
      status: 'success',
      message: 'All notifications marked as read'
    });
  } catch (error) {
    next(error);
  }
});

export default router;
