import express from 'express';
import { prisma } from '../config/prisma.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Fetch announcements based on user role audience
router.get('/', protect, async (req, res, next) => {
  try {
    const { role } = req.user;
    const now = new Date();
    
    const announcements = await prisma.announcement.findMany({
      where: {
        AND: [
          {
            OR: [
              { targetAudience: 'all' },
              { targetAudience: role === 'student' ? 'students' : 'lecturers' }
            ]
          },
          {
            OR: [
              { expiryDate: null },
              { expiryDate: { gte: now } }
            ]
          }
        ]
      },
      orderBy: [
        { isPinned: 'desc' },
        { createdAt: 'desc' }
      ],
      include: {
        author: {
          select: {
            name: true,
            role: true
          }
        }
      }
    });

    return res.status(200).json({
      status: 'success',
      data: announcements
    });
  } catch (error) {
    next(error);
  }
});

// Create a new announcement (Admin, HOD, Lecturers, and Course Reps)
router.post('/', protect, authorize('admin', 'hod', 'lecturer', 'course_rep'), async (req, res, next) => {
  try {
    const { title, content, targetAudience, isPinned, expiryDate } = req.body;
    const authorId = req.user.id;

    if (!title || !content) {
      return res.status(400).json({ status: 'error', message: 'Title and content are required' });
    }

    const announcement = await prisma.announcement.create({
      data: {
        title,
        content,
        targetAudience: targetAudience || 'all',
        isPinned: isPinned || false,
        expiryDate: expiryDate ? new Date(expiryDate) : null,
        authorId
      }
    });

    return res.status(201).json({
      status: 'success',
      message: 'Announcement created successfully',
      data: announcement
    });
  } catch (error) {
    next(error);
  }
});

// Delete an announcement
router.delete('/:id', protect, authorize('admin', 'hod', 'lecturer', 'course_rep'), async (req, res, next) => {
  try {
    const { id } = req.params;
    const announcementId = parseInt(id);

    const existing = await prisma.announcement.findUnique({
      where: { id: announcementId }
    });

    if (!existing) {
      return res.status(404).json({ status: 'error', message: 'Announcement not found' });
    }

    // Course Reps can only delete their own announcements
    if (req.user.role === 'student' && req.user.is_course_rep && existing.authorId !== req.user.id) {
      return res.status(403).json({
        status: 'error',
        message: 'Forbidden: Course Representatives can only delete their own announcements.'
      });
    }

    await prisma.announcement.delete({
      where: { id: announcementId }
    });

    return res.status(200).json({
      status: 'success',
      message: 'Announcement deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

export default router;
