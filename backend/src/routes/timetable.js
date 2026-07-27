import express from 'express';
import { prisma } from '../config/prisma.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Retrieve all timetable slots with course and lecturer details
router.get('/', protect, async (req, res, next) => {
  try {
    const slots = await prisma.timetableSlot.findMany({
      include: {
        course: {
          select: {
            title: true
          }
        },
        lecturer: {
          include: {
            user: {
              select: {
                name: true
              }
            }
          }
        },
        academicYear: true,
        semester: true
      },
      orderBy: [
        { dayOfWeek: 'asc' },
        { startTime: 'asc' }
      ]
    });

    // Format structure to match frontend expectations
    const formattedSlots = slots.map(slot => ({
      id: slot.id,
      courseCode: slot.courseCode,
      courseTitle: slot.course?.title || '',
      lecturerName: slot.lecturer?.user?.name || 'Assigned Lecturer',
      dayOfWeek: slot.dayOfWeek,
      startTime: slot.startTime,
      endTime: slot.endTime,
      room: slot.room,
      deliveryMode: slot.deliveryMode,
      academicYear: slot.academicYear?.name || '',
      semester: slot.semester?.name || ''
    }));

    return res.status(200).json({
      status: 'success',
      data: formattedSlots
    });
  } catch (error) {
    next(error);
  }
});

// Create a new timetable slot (HOD and Admin)
router.post('/', protect, authorize('admin', 'hod'), async (req, res, next) => {
  try {
    const { courseCode, lecturerProfileId, dayOfWeek, startTime, endTime, room, deliveryMode } = req.body;
    
    if (!courseCode || !lecturerProfileId || !dayOfWeek || !startTime || !endTime || !room) {
      return res.status(400).json({ status: 'error', message: 'All fields are required' });
    }

    const activeYear = await prisma.academicYear.findFirst({ orderBy: { id: 'desc' } });
    const academicYearId = activeYear?.id || 1;
    const activeSem = await prisma.semester.findFirst({ where: { academicYearId } });
    const semesterId = activeSem?.id || 1;

    const newSlot = await prisma.timetableSlot.create({
      data: {
        courseCode,
        lecturerProfileId,
        dayOfWeek,
        startTime,
        endTime,
        room,
        deliveryMode: deliveryMode || 'Face-to-Face',
        academicYearId,
        semesterId
      }
    });

    return res.status(201).json({
      status: 'success',
      message: 'Timetable slot created successfully',
      data: newSlot
    });
  } catch (error) {
    next(error);
  }
});

// Update a timetable slot (HOD and Admin)
router.put('/:id', protect, authorize('admin', 'hod'), async (req, res, next) => {
  try {
    const { id } = req.params;
    const { room, dayOfWeek, startTime, endTime, lecturerProfileId, deliveryMode } = req.body;

    const dataToUpdate = {};
    if (room) dataToUpdate.room = room;
    if (dayOfWeek) dataToUpdate.dayOfWeek = dayOfWeek;
    if (startTime) dataToUpdate.startTime = startTime;
    if (endTime) dataToUpdate.endTime = endTime;
    if (lecturerProfileId) dataToUpdate.lecturerProfileId = lecturerProfileId;
    if (deliveryMode) dataToUpdate.deliveryMode = deliveryMode;

    const updatedSlot = await prisma.timetableSlot.update({
      where: { id: parseInt(id) },
      data: dataToUpdate
    });

    return res.status(200).json({
      status: 'success',
      message: 'Timetable slot updated successfully',
      data: updatedSlot
    });
  } catch (error) {
    next(error);
  }
});

// Delete a timetable slot (HOD and Admin)
router.delete('/:id', protect, authorize('admin', 'hod'), async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.timetableSlot.delete({
      where: { id: parseInt(id) }
    });

    return res.status(200).json({
      status: 'success',
      message: 'Timetable slot deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

export default router;
