import { prisma } from '../config/prisma.js';

/**
 * Get courses assigned to the logged-in Course Rep's department
 */
export const getMyCourses = async (req, res, next) => {
  try {
    const student = await prisma.studentProfile.findUnique({
      where: { id: req.user.id }
    });
    if (!student) {
      return res.status(404).json({ status: 'error', message: 'Student profile not found' });
    }

    const courses = await prisma.course.findMany({
      where: { departmentId: student.departmentId },
      orderBy: { code: 'asc' }
    });
    
    return res.status(200).json({ status: 'success', data: courses });
  } catch (error) {
    next(error);
  }
};

/**
 * Get student roster for the class (filtered by level, programme, or search query)
 */
export const getClassStudents = async (req, res, next) => {
  try {
    const student = await prisma.studentProfile.findUnique({
      where: { id: req.user.id }
    });
    if (!student) {
      return res.status(404).json({ status: 'error', message: 'Student profile not found' });
    }

    const { search, level, programme } = req.query;

    const whereClause = {
      departmentId: student.departmentId
    };

    if (level) {
      whereClause.level = level;
    }

    if (programme) {
      whereClause.programme = { name: { contains: programme } };
    }

    if (search) {
      whereClause.user = {
        role: 'student',
        OR: [
          { name: { contains: search } },
          { id: { contains: search } },
          { email: { contains: search } }
        ]
      };
    }

    const students = await prisma.studentProfile.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            name: true,
            email: true,
            profilePhoto: true,
            status: true
          }
        },
        programme: { select: { name: true } },
        department: { select: { name: true } },
        _count: {
          select: {
            registrations: true,
            attendance: true
          }
        }
      },
      orderBy: {
        user: { name: 'asc' }
      }
    });

    const formatted = students.map(s => ({
      id: s.id,
      name: s.user?.name || '',
      email: s.user?.email || '',
      department: s.department?.name || '',
      programme: s.programme?.name || '',
      level: s.level,
      profile_photo: s.user?.profilePhoto || null,
      status: s.user?.status || 'Active',
      registeredCoursesCount: s._count?.registrations || 0,
      attendanceCount: s._count?.attendance || 0
    }));

    return res.status(200).json({ status: 'success', data: formatted });
  } catch (error) {
    next(error);
  }
};

/**
 * Get lecturers assigned to the courses in the course rep's department
 */
export const getCourseLecturers = async (req, res, next) => {
  try {
    const student = await prisma.studentProfile.findUnique({
      where: { id: req.user.id }
    });
    if (!student) {
      return res.status(404).json({ status: 'error', message: 'Student profile not found' });
    }

    const assignments = await prisma.courseAssignment.findMany({
      where: {
        course: { departmentId: student.departmentId }
      },
      include: {
        lecturer: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                profilePhoto: true,
                status: true
              }
            },
            department: { select: { name: true } }
          }
        },
        course: { select: { code: true, title: true } }
      }
    });

    const lecturers = assignments.map(a => ({
      id: a.lecturer?.id || '',
      name: a.lecturer?.user?.name || '',
      email: a.lecturer?.user?.email || '',
      department: a.lecturer?.department?.name || 'Computer Science',
      profile_photo: a.lecturer?.user?.profilePhoto || null,
      course_code: a.courseCode,
      course_title: a.course?.title || ''
    }));

    return res.status(200).json({ status: 'success', data: lecturers });
  } catch (error) {
    next(error);
  }
};

/**
 * Get timetable details for the courses in the course rep's department
 */
export const getCourseTimetable = async (req, res, next) => {
  try {
    const student = await prisma.studentProfile.findUnique({
      where: { id: req.user.id }
    });
    if (!student) {
      return res.status(404).json({ status: 'error', message: 'Student profile not found' });
    }

    const slots = await prisma.timetableSlot.findMany({
      where: {
        course: { departmentId: student.departmentId }
      },
      include: {
        course: { select: { title: true } },
        lecturer: {
          include: {
            user: { select: { name: true } }
          }
        }
      },
      orderBy: { dayOfWeek: 'asc' }
    });

    const timetable = slots.map(t => ({
      id: t.id,
      course_code: t.courseCode,
      course_title: t.course?.title || '',
      day_of_week: t.dayOfWeek,
      start_time: t.startTime,
      end_time: t.endTime,
      venue: t.room,
      status: t.lecturerStatus,
      lecturer_name: t.lecturer?.user?.name || 'Assigned Lecturer'
    }));

    return res.status(200).json({ status: 'success', data: timetable });
  } catch (error) {
    next(error);
  }
};

/**
 * Update the lecturer arrival status for a timetable slot
 */
export const updateLecturerStatus = async (req, res, next) => {
  try {
    const { slotId } = req.params;
    const { status } = req.body;

    if (!status || !['Present', 'Absent', 'Excused'].includes(status)) {
      return res.status(400).json({ status: 'error', message: 'Invalid status. Must be Present, Absent, or Excused.' });
    }

    const updated = await prisma.timetableSlot.update({
      where: { id: parseInt(slotId) },
      data: { lecturerStatus: status }
    });

    return res.status(200).json({
      status: 'success',
      message: 'Lecturer status updated successfully',
      data: {
        id: updated.id,
        status: updated.lecturerStatus
      }
    });
  } catch (error) {
    next(error);
  }
};

export default {
  getMyCourses,
  getClassStudents,
  getCourseLecturers,
  getCourseTimetable,
  updateLecturerStatus
};
