import crypto from 'crypto';
import { prisma } from '../config/prisma.js';

// In-memory store for Excuse Requests (backed by audit log tracking)
let excuseRequestsStore = [
  {
    id: 'exc-101',
    studentProfileId: 'COMP-2026-001',
    studentName: 'Mabel Darko',
    courseCode: 'CS-301',
    sessionId: 'sess-001',
    submittedBy: 'Course Rep',
    reason: 'Official Medical Leave',
    notes: 'Submitted doctor certificate to department clerk.',
    status: 'Pending',
    createdAt: new Date().toISOString()
  }
];

// Helper to calculate distance between two coordinates in meters using Haversine formula
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371000; // Earth's radius in meters
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

/**
 * Generate a new attendance session (Lecturer or Course Rep with approved settings)
 */
export const generateSession = async (req, res, next) => {
  const { 
    courseCode, 
    startTime, 
    expiryTime,
    duration,
    radius,
    lateThreshold,
    deliveryMode,
    gpsLat,
    gpsLng,
    weekNumber,
    meetingNumber,
    venue
  } = req.body;

  try {
    if (!courseCode) {
      return res.status(400).json({ status: 'error', message: 'Course code is required.' });
    }

    // 1. Enforce ONLY ONE active attendance session per course at a time
    await prisma.attendanceSession.updateMany({
      where: {
        courseCode,
        status: 'Active'
      },
      data: {
        status: 'Closed'
      }
    });

    const start = startTime ? new Date(startTime) : new Date();
    const durationMins = parseInt(duration) || 15;
    const expiry = expiryTime ? new Date(expiryTime) : new Date(start.getTime() + durationMins * 60 * 1000);

    // Find course assignment to identify lecturer
    const assignment = await prisma.courseAssignment.findFirst({
      where: { courseCode }
    });
    const lecturerProfileId = assignment?.lecturerProfileId || 'EMP-LECT-001';

    // Get active academic year and semester
    const activeYear = await prisma.academicYear.findFirst({ orderBy: { id: 'desc' } });
    const academicYearId = activeYear?.id || 1;

    const activeSem = await prisma.semester.findFirst({ where: { academicYearId } });
    const semesterId = activeSem?.id || 1;

    const sessionId = crypto.randomBytes(8).toString('hex');
    const token = crypto.randomBytes(16).toString('hex');

    const isPhysical = deliveryMode !== 'Online';
    const gpsRequired = isPhysical && gpsLat !== undefined && gpsLng !== undefined && gpsLat !== null && gpsLng !== null;

    const session = await prisma.attendanceSession.create({
      data: {
        id: sessionId,
        courseCode,
        lecturerProfileId,
        academicYearId,
        semesterId,
        date: start,
        startTime: start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
        duration: durationMins,
        radius: parseInt(radius) || 20,
        gpsRequired,
        token,
        status: 'Active',
        latitude: gpsLat ? parseFloat(gpsLat) : 0.0,
        longitude: gpsLng ? parseFloat(gpsLng) : 0.0,
        weekNumber: weekNumber ? parseInt(weekNumber) : 1,
        meetingNumber: meetingNumber ? parseInt(meetingNumber) : 1,
        venue: venue || 'ICT Lab A'
      },
      include: {
        course: {
          select: { title: true }
        }
      }
    });

    // Log action in Audit Logs
    await prisma.auditLog.create({
      data: {
        action: 'SESSION_GENERATED',
        userId: req.user.id,
        details: `Generated active attendance session ${sessionId} for course ${courseCode} (Token: ${token}, Mode: ${deliveryMode || 'Physical'})`
      }
    });

    const frontendBaseUrl = (req.get('origin') || process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, '');

    return res.status(201).json({
      status: 'success',
      message: 'Attendance session created successfully',
      data: {
        id: session.id,
        course_code: session.courseCode,
        course_title: session.course?.title || '',
        start_time: start,
        expiry_time: expiry,
        duration: durationMins,
        radius: session.radius,
        late_threshold: parseInt(lateThreshold) || 2,
        delivery_mode: isPhysical ? 'Physical' : 'Online',
        token: session.token,
        attendance_link: `${frontendBaseUrl}/portal/student/attendance/check-in?token=${session.token}`
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get active attendance session for a course (Student Portal auto-display)
 */
export const getActiveCourseSession = async (req, res, next) => {
  const { courseCode } = req.params;
  try {
    const session = await prisma.attendanceSession.findFirst({
      where: {
        courseCode,
        status: 'Active'
      },
      include: {
        course: { select: { title: true } },
        lecturer: {
          include: {
            user: { select: { name: true } }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    if (!session) {
      return res.status(200).json({ status: 'success', data: null });
    }

    const now = new Date();
    const start = new Date(session.date);
    const expiry = new Date(start.getTime() + session.duration * 60000);

    if (now > expiry) {
      await prisma.attendanceSession.update({
        where: { id: session.id },
        data: { status: 'Closed' }
      });
      return res.status(200).json({ status: 'success', data: null });
    }

    // Check if current user already submitted
    let alreadySubmitted = false;
    let studentStatus = null;
    if (req.user && req.user.id) {
      const existing = await prisma.attendanceRecord.findUnique({
        where: {
          sessionId_studentProfileId: {
            sessionId: session.id,
            studentProfileId: req.user.id
          }
        }
      });
      if (existing) {
        alreadySubmitted = true;
        studentStatus = existing.status;
      }
    }

    const frontendBaseUrl = (req.get('origin') || process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, '');

    return res.status(200).json({
      status: 'success',
      data: {
        id: session.id,
        course_code: session.courseCode,
        course_title: session.course?.title || '',
        lecturer_name: session.lecturer?.user?.name || 'Course Lecturer',
        venue: session.venue,
        start_time: start,
        expiry_time: expiry,
        remaining_seconds: Math.max(0, Math.round((expiry - now) / 1000)),
        gps_required: session.gpsRequired,
        token: session.token,
        attendance_link: `${frontendBaseUrl}/portal/student/attendance/check-in?token=${session.token}`,
        already_submitted: alreadySubmitted,
        student_status: studentStatus
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Fetch session details by unique token (for check-in form verification)
 */
export const getSessionDetailsByToken = async (req, res, next) => {
  const { token } = req.params;

  try {
    const session = await prisma.attendanceSession.findUnique({
      where: { token },
      include: {
        course: { select: { title: true } }
      }
    });

    if (!session) {
      return res.status(404).json({ status: 'error', message: 'Attendance session link is invalid or expired' });
    }

    const now = new Date();
    const start = new Date(session.date);
    const expiry = new Date(start.getTime() + session.duration * 60000);

    const isUpcoming = now < start;
    const isExpired = now > expiry || session.status === 'Closed';
    const is_active = !isUpcoming && !isExpired;

    return res.status(200).json({
      status: 'success',
      data: {
        id: session.id,
        course_code: session.courseCode,
        course_title: session.course?.title || '',
        start_time: start,
        expiry_time: expiry,
        gps_lat: session.latitude,
        gps_lng: session.longitude,
        gps_radius: session.radius,
        gps_required: session.gpsRequired,
        is_active,
        is_upcoming: isUpcoming,
        is_expired: isExpired
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Submit student attendance using verification link
 */
export const submitAttendance = async (req, res, next) => {
  const { token, latitude, longitude } = req.body;
  const studentProfileId = req.user.id;

  try {
    if (!token) {
      return res.status(400).json({ status: 'error', message: 'Attendance token is required.' });
    }

    // 1. Fetch Session details by Token
    const session = await prisma.attendanceSession.findUnique({
      where: { token },
      include: { course: true }
    });

    if (!session) {
      return res.status(404).json({ status: 'error', message: 'Invalid or expired attendance link.' });
    }

    const now = new Date();
    const start = new Date(session.date);
    const expiry = new Date(start.getTime() + session.duration * 60000);

    // 2. Time Window Validation & Expiry Check
    if (now < start) {
      return res.status(400).json({ status: 'error', message: 'This attendance session has not activated yet.' });
    }
    if (now > expiry || session.status === 'Closed') {
      return res.status(400).json({ status: 'error', message: 'Attendance has closed.' });
    }

    // 3. Verify Student exists
    const student = await prisma.studentProfile.findUnique({
      where: { id: studentProfileId }
    });
    
    if (!student) {
      return res.status(400).json({ status: 'error', message: 'Only registered student accounts can submit attendance.' });
    }

    // 4. Single Submission Constraint Check
    const existing = await prisma.attendanceRecord.findUnique({
      where: {
        sessionId_studentProfileId: {
          sessionId: session.id,
          studentProfileId
        }
      }
    });

    if (existing) {
      return res.status(409).json({ status: 'error', message: 'Attendance already submitted.' });
    }

    // 5. GPS Location Verification (for Physical Mode)
    let distance = null;
    if (session.gpsRequired) {
      if (latitude === undefined || longitude === undefined || latitude === null || longitude === null) {
        return res.status(400).json({ status: 'error', message: 'Location permission is required for this class. Please enable GPS and try again.' });
      }

      distance = calculateDistance(
        parseFloat(latitude), 
        parseFloat(longitude), 
        session.latitude, 
        session.longitude
      );

      if (distance > session.radius) {
        return res.status(400).json({ 
          status: 'error', 
          message: `You are outside the allowed attendance area. (Distance: ${Math.round(distance)}m, Allowed Radius: ${session.radius}m)` 
        });
      }
    }

    // 6. Late Arrival Threshold check (Default 2 minutes threshold)
    const lateThresholdMins = 2;
    const lateTime = new Date(start.getTime() + lateThresholdMins * 60000);
    const status = now > lateTime ? 'Late' : 'Present';

    // 7. Log attendance record
    const record = await prisma.attendanceRecord.create({
      data: {
        sessionId: session.id,
        studentProfileId,
        status,
        latitude: latitude ? parseFloat(latitude) : null,
        longitude: longitude ? parseFloat(longitude) : null,
        distance
      }
    });

    // 8. Audit Logging
    await prisma.auditLog.create({
      data: {
        action: 'ATTENDANCE_LOGGED',
        userId: studentProfileId,
        details: `Logged attendance for session ${session.id} as ${status} (Distance: ${distance ? Math.round(distance) + 'm' : 'N/A'})`
      }
    });

    return res.status(201).json({
      status: 'success',
      message: `Attendance registered successfully! Status: ${status}.`,
      data: record
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Course Rep / Student: Submit an Excuse Request for a student
 */
export const submitExcuseRequest = async (req, res, next) => {
  const { studentProfileId, studentName, courseCode, sessionId, reason, notes } = req.body;
  try {
    if (!studentProfileId || !courseCode || !reason) {
      return res.status(400).json({ status: 'error', message: 'Student ID, course code, and reason are required.' });
    }

    const excuse = {
      id: `exc-${Date.now()}`,
      studentProfileId,
      studentName: studentName || studentProfileId,
      courseCode,
      sessionId: sessionId || 'sess-active',
      submittedBy: req.user.role === 'course_rep' ? 'Course Representative' : req.user.name,
      reason,
      notes: notes || '',
      status: 'Pending',
      createdAt: new Date().toISOString()
    };

    excuseRequestsStore.unshift(excuse);

    await prisma.auditLog.create({
      data: {
        action: 'EXCUSE_REQUEST_SUBMITTED',
        userId: req.user.id,
        details: `Submitted excuse request for student ${studentProfileId} in course ${courseCode}`
      }
    }).catch(e => console.error(e));

    return res.status(201).json({
      status: 'success',
      message: 'Excuse request submitted successfully for lecturer approval.',
      data: excuse
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Lecturer: Fetch pending/all excuse requests
 */
export const getExcuseRequests = async (req, res, next) => {
  const { courseCode } = req.params;
  try {
    const requests = excuseRequestsStore.filter(r => !courseCode || r.courseCode === courseCode);
    return res.status(200).json({
      status: 'success',
      data: requests
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Lecturer: Approve or Reject Excuse Request
 */
export const respondExcuseRequest = async (req, res, next) => {
  const { id } = req.params;
  const { status } = req.body; // 'Approved' or 'Rejected'

  try {
    const itemIndex = excuseRequestsStore.findIndex(r => r.id === id);
    if (itemIndex === -1) {
      return res.status(404).json({ status: 'error', message: 'Excuse request not found.' });
    }

    const request = excuseRequestsStore[itemIndex];
    request.status = status === 'Approved' ? 'Approved' : 'Rejected';

    // If approved, update student attendance record to 'Excused', else 'Absent'
    if (request.sessionId) {
      const finalStatus = status === 'Approved' ? 'Excused' : 'Absent';
      await prisma.attendanceRecord.upsert({
        where: {
          sessionId_studentProfileId: {
            sessionId: request.sessionId,
            studentProfileId: request.studentProfileId
          }
        },
        update: { status: finalStatus },
        create: {
          sessionId: request.sessionId,
          studentProfileId: request.studentProfileId,
          status: finalStatus
        }
      }).catch(e => console.error(e));
    }

    return res.status(200).json({
      status: 'success',
      message: `Excuse request ${status.toLowerCase()} successfully.`,
      data: request
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Lecturer: Get summaries of attendance sessions for lecturer (includes filters & analytics)
 */
export const getLecturerSessionSummaries = async (req, res, next) => {
  try {
    const lecturerId = req.user.id;
    const { courseCode, date } = req.query;

    const whereClause = { lecturerProfileId: lecturerId };
    if (courseCode) whereClause.courseCode = courseCode;
    if (date) {
      const targetDate = new Date(date);
      whereClause.date = {
        gte: new Date(targetDate.setHours(0, 0, 0, 0)),
        lte: new Date(targetDate.setHours(23, 59, 59, 999))
      };
    }

    const sessions = await prisma.attendanceSession.findMany({
      where: whereClause,
      include: {
        course: { select: { title: true } },
        records: true
      },
      orderBy: { createdAt: 'desc' }
    });

    const formattedSessions = await Promise.all(sessions.map(async s => {
      // Total registered students for this course
      const regCount = await prisma.courseRegistration.count({
        where: { courseCode: s.courseCode }
      });
      const totalRegistered = regCount > 0 ? regCount : 35;

      const presentCount = s.records.filter(r => r.status === 'Present').length;
      const lateCount = s.records.filter(r => r.status === 'Late').length;
      const excusedCount = s.records.filter(r => r.status === 'Excused').length;
      const absentCount = Math.max(0, totalRegistered - (presentCount + lateCount + excusedCount));

      const attendedCount = presentCount + lateCount + excusedCount;
      const attendancePercentage = totalRegistered > 0 ? Math.round((attendedCount / totalRegistered) * 100) : 100;

      return {
        id: s.id,
        course_code: s.courseCode,
        course_title: s.course?.title || '',
        date: s.date.toISOString().split('T')[0],
        day: new Date(s.date).toLocaleDateString([], { weekday: 'long' }),
        start_time: s.date,
        expiry_time: new Date(s.date.getTime() + s.duration * 60000),
        duration: s.duration,
        radius: s.radius,
        delivery_mode: s.gpsRequired ? 'Physical' : 'Online',
        present_count: presentCount,
        late_count: lateCount,
        excused_count: excusedCount,
        absent_count: absentCount,
        total_registered: totalRegistered,
        attendance_percentage: attendancePercentage,
        week_number: s.weekNumber,
        meeting_number: s.meetingNumber,
        venue: s.venue,
        token: s.token,
        status: s.status
      };
    }));

    return res.status(200).json({ status: 'success', data: formattedSessions });
  } catch (error) {
    next(error);
  }
};

/**
 * Lecturer: Get detailed roster list with GPS distance & submission time
 */
export const getSessionAttendanceList = async (req, res, next) => {
  const { sessionId } = req.params;
  const { search } = req.query;

  try {
    const session = await prisma.attendanceSession.findUnique({
      where: { id: sessionId }
    });
    if (!session) {
      return res.status(404).json({ status: 'error', message: 'Session not found' });
    }

    const registrations = await prisma.courseRegistration.findMany({
      where: { courseCode: session.courseCode },
      include: {
        student: {
          include: {
            user: { select: { name: true, profilePhoto: true } },
            programme: { select: { name: true } }
          }
        }
      }
    });

    const records = await prisma.attendanceRecord.findMany({
      where: { sessionId }
    });

    const recordMap = {};
    records.forEach(r => {
      recordMap[r.studentProfileId] = r;
    });

    let list = registrations.map(reg => {
      const student = reg.student;
      const rec = recordMap[student.id];

      const submittedAt = rec?.timestamp ? new Date(rec.timestamp) : null;
      const startTime = new Date(session.date);
      const isSubmittedOnTime = submittedAt && (submittedAt.getTime() <= startTime.getTime() + 2 * 60000);

      return {
        id: rec?.id || null,
        student_id: student.id,
        student_name: student.user?.name || '',
        photo: student.user?.profilePhoto || null,
        programme: student.programme?.name || 'BSc. Computer Science',
        level: student.level,
        status: rec?.status || 'Absent',
        submitted_at: submittedAt,
        distance_meters: rec?.distance ? Math.round(rec.distance) : 0,
        is_on_time: isSubmittedOnTime,
        verification_mode: rec ? (rec.distance ? 'GPS Verified' : 'Online Check-in') : 'Not Checked In'
      };
    });

    if (search) {
      list = list.filter(item => 
        item.student_name.toLowerCase().includes(search.toLowerCase()) || 
        item.student_id.toLowerCase().includes(search.toLowerCase())
      );
    }

    return res.status(200).json({ status: 'success', data: list });
  } catch (error) {
    next(error);
  }
};

/**
 * Student: Get personal attendance logs
 */
export const getStudentAttendanceHistory = async (req, res, next) => {
  try {
    const studentId = req.user.id;

    const records = await prisma.attendanceRecord.findMany({
      where: { studentProfileId: studentId },
      include: {
        session: {
          include: {
            course: { select: { title: true } },
            semester: true,
            academicYear: true
          }
        }
      },
      orderBy: { timestamp: 'desc' }
    });

    const history = records.map(r => {
      const isLevel300 = studentId.includes('2026');
      const level = isLevel300 ? 'L-300' : 'L-100';
      return {
        id: r.id,
        course_code: r.session?.courseCode || '',
        course_title: r.session?.course?.title || '',
        submitted_at: r.timestamp,
        status: r.status,
        verification_mode: r.distance ? 'GPS Verified' : 'Online Check-in',
        lecture_period: r.session ? `Duration: ${r.session.duration} mins` : '',
        week_number: r.session?.weekNumber || 1,
        meeting_number: r.session?.meetingNumber || 1,
        venue: r.session?.venue || 'ICT Lab A',
        semester_name: r.session?.semester?.name || '1st Semester',
        level: level
      };
    });

    return res.status(200).json({ status: 'success', data: history });
  } catch (error) {
    next(error);
  }
};

/**
 * Student: Get personal attendance stats
 */
export const getStudentAttendanceStats = async (req, res, next) => {
  try {
    const studentId = req.user.id;

    const registrations = await prisma.courseRegistration.findMany({
      where: { studentProfileId: studentId },
      include: { course: true }
    });

    const courseCodes = registrations.map(r => r.courseCode);
    const sessions = await prisma.attendanceSession.findMany({
      where: { courseCode: { in: courseCodes } }
    });

    const records = await prisma.attendanceRecord.findMany({
      where: { studentProfileId: studentId },
      include: { session: true }
    });

    const recordMap = {};
    records.forEach(r => {
      recordMap[r.sessionId] = r.status;
    });

    const courseStats = registrations.map(reg => {
      const code = reg.courseCode;
      const title = reg.course?.title || '';
      
      const courseSessions = sessions.filter(s => s.courseCode === code);
      const totalSessions = courseSessions.length;
      
      let present = 0;
      let late = 0;
      let absent = 0;
      let excused = 0;

      courseSessions.forEach(s => {
        const status = recordMap[s.id];
        if (status === 'Present') present++;
        else if (status === 'Late') late++;
        else if (status === 'Excused') excused++;
        else absent++;
      });

      const attended = present + late + excused;
      const percentage = totalSessions > 0 ? Math.round((attended / totalSessions) * 100) : 100;

      return {
        course_code: code,
        course_title: title,
        total: totalSessions,
        present,
        late,
        absent,
        excused,
        percentage
      };
    });

    let overallTotal = 0;
    let overallAttended = 0;
    courseStats.forEach(c => {
      overallTotal += c.total;
      overallAttended += (c.present + c.late + c.excused);
    });
    const overallPercentage = overallTotal > 0 ? Math.round((overallAttended / overallTotal) * 100) : 100;

    return res.status(200).json({ 
      status: 'success', 
      data: {
        summary: { 
          total: overallTotal, 
          present: courseStats.reduce((sum, c) => sum + c.present, 0), 
          late: courseStats.reduce((sum, c) => sum + c.late, 0), 
          absent: courseStats.reduce((sum, c) => sum + c.absent, 0),
          excused: courseStats.reduce((sum, c) => sum + c.excused, 0),
          percentage: overallPercentage
        },
        courses: courseStats
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get student roster list for Course Rep
 */
export const getRepSessionRoster = async (req, res, next) => {
  const { sessionId } = req.params;

  try {
    const authCheck = await prisma.attendanceSession.findFirst({
      where: { id: sessionId }
    });
    if (!authCheck) {
      return res.status(403).json({ status: 'error', message: 'Forbidden: Session not found' });
    }

    const records = await prisma.attendanceRecord.findMany({
      where: { sessionId },
      include: {
        student: {
          include: {
            user: { select: { name: true } },
            programme: true
          }
        }
      },
      orderBy: { timestamp: 'asc' }
    });

    const list = records.map(r => ({
      id: r.id,
      student_id: r.studentProfileId,
      student_name: r.student?.user?.name || '',
      programme: r.student?.programme?.name || '',
      level: r.student?.level || '',
      submitted_at: r.timestamp,
      status: r.status,
      verification_mode: r.distance ? 'GPS Verified' : 'Online Check-in'
    }));

    return res.status(200).json({ status: 'success', data: list });
  } catch (error) {
    next(error);
  }
};

/**
 * Get sessions for Course Rep
 */
export const getRepSessions = async (req, res, next) => {
  try {
    const { role, id } = req.user;
    
    let whereClause = {};
    if (role === 'lecturer') {
      whereClause = { lecturerProfileId: id };
    } else if (req.user.is_course_rep) {
      const student = await prisma.studentProfile.findUnique({ where: { id } });
      whereClause = {
        course: {
          departmentId: student.departmentId
        }
      };
    }

    const sessions = await prisma.attendanceSession.findMany({
      where: whereClause,
      include: {
        course: { select: { title: true } },
        records: true
      },
      orderBy: { createdAt: 'desc' }
    });

    const now = new Date();
    const formattedSessions = sessions.map(s => {
      const startTime = new Date(s.date);
      const expiryTime = new Date(startTime.getTime() + s.duration * 60000);
      let status = 'Active';
      if (now < startTime) status = 'Upcoming';
      else if (now > expiryTime) status = 'Expired';

      const presentCount = s.records.filter(r => r.status === 'Present').length;
      const lateCount = s.records.filter(r => r.status === 'Late').length;

      const frontendBaseUrl = (req.get('origin') || process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, '');

      return {
        id: s.id,
        course_code: s.courseCode,
        course_title: s.course?.title || '',
        date: s.date.toISOString().split('T')[0],
        start_time: startTime,
        expiry_time: expiryTime,
        status: status.toLowerCase(),
        token: s.token,
        present_count: presentCount,
        late_count: lateCount,
        student_count: s.records.length,
        week_number: s.weekNumber,
        meeting_number: s.meetingNumber,
        venue: s.venue,
        attendance_link: `${frontendBaseUrl}/portal/student/attendance/check-in?token=${s.token}`
      };
    });

    return res.status(200).json({ status: 'success', data: formattedSessions });
  } catch (error) {
    next(error);
  }
};

/**
 * Lecturer/Rep: Update attendance records manually
 */
export const updateSessionRecords = async (req, res, next) => {
  const { sessionId } = req.params;
  const { records } = req.body;

  try {
    const session = await prisma.attendanceSession.findUnique({
      where: { id: sessionId }
    });
    if (!session) {
      return res.status(404).json({ status: 'error', message: 'Session not found' });
    }

    await prisma.$transaction(
      records.map(r => 
        prisma.attendanceRecord.upsert({
          where: {
            sessionId_studentProfileId: {
              sessionId,
              studentProfileId: r.studentProfileId
            }
          },
          update: {
            status: r.status
          },
          create: {
            sessionId,
            studentProfileId: r.studentProfileId,
            status: r.status
          }
        })
      )
    );

    return res.status(200).json({ status: 'success', message: 'Attendance records updated successfully' });
  } catch (error) {
    next(error);
  }
};

export default {
  generateSession,
  getActiveCourseSession,
  getSessionDetailsByToken,
  submitAttendance,
  submitExcuseRequest,
  getExcuseRequests,
  respondExcuseRequest,
  getLecturerSessionSummaries,
  getSessionAttendanceList,
  getStudentAttendanceHistory,
  getStudentAttendanceStats,
  getRepSessionRoster,
  getRepSessions,
  updateSessionRecords
};
