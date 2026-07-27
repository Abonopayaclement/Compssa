import express from 'express';
import { prisma } from '../config/prisma.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { createNotification } from '../utils/notifications.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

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

const router = express.Router();

// GET active settings (e.g. activeSemester) - accessible by protected users
router.get('/settings', protect, (req, res) => {
  return res.status(200).json({ status: 'success', data: getSystemSettings() });
});

// Fetch student dashboard stats - defined before parameterized routes to avoid intercepting
router.get('/student/stats', protect, authorize('student', 'course_rep'), async (req, res, next) => {
  try {
    const studentId = req.user.id;

    // Fetch registered courses
    const registrations = await prisma.courseRegistration.findMany({
      where: { studentProfileId: studentId },
      include: {
        course: true
      }
    });

    const registeredCodes = registrations.map(r => r.courseCode);

    // Fetch all results to calculate CGPA and GPA
    const results = await prisma.result.findMany({
      where: { studentProfileId: studentId }
    });

    let totalCredits = 0;
    let totalGpaPoints = 0;
    let gradedCoursesCount = 0;

    results.forEach(r => {
      totalCredits += 3;
      totalGpaPoints += r.gpa * 3;
      gradedCoursesCount++;
    });

    const cGPA = gradedCoursesCount > 0 ? parseFloat((totalGpaPoints / totalCredits).toFixed(2)) : 0.0;
    const latestGPA = gradedCoursesCount > 0 ? results[results.length - 1].gpa : 0.0;
    const creditsRegistered = registrations.length * 3;

    // Fetch recent announcements
    const announcements = await prisma.announcement.findMany({
      where: {
        OR: [
          { targetAudience: 'all' },
          { targetAudience: 'students' }
        ]
      },
      take: 5,
      orderBy: { createdAt: 'desc' }
    });

    // Fetch upcoming events
    const dbEvents = await prisma.event.findMany({
      take: 5,
      orderBy: { eventDate: 'asc' }
    });

    // Fetch recent resources uploaded for student's registered courses
    let recentResources = [];
    if (registeredCodes.length > 0) {
      recentResources = await prisma.learningResource.findMany({
        where: {
          courseCode: { in: registeredCodes }
        },
        take: 5,
        orderBy: { uploadedAt: 'desc' }
      });
    }

    // Recent student activity log
    const recentActivities = await prisma.auditLog.findMany({
      where: { userId: studentId },
      take: 5,
      orderBy: { timestamp: 'desc' }
    });

    // Map registered courses with progress
    const formattedCourses = registrations.map(r => {
      const result = results.find(res => res.courseCode === r.courseCode);
      return {
        code: r.courseCode,
        title: r.course?.title || '',
        credits: r.course?.creditHours || 3,
        progress: result ? `CA: ${result.caScore}/40` : 'CA: Pending'
      };
    });

    return res.status(200).json({
      status: 'success',
      data: {
        cGPA,
        latestGPA,
        creditsRegistered,
        pendingDues: 150.00,
        registeredCourses: formattedCourses,
        recentAnnouncements: announcements.map(ann => ({
          id: ann.id,
          title: ann.title,
          category: ann.targetAudience === 'all' ? 'compssa' : 'department',
          date: new Date(ann.createdAt).toLocaleDateString([], { day: '2-digit', month: 'short' })
        })),
        upcomingEvents: dbEvents.map(evt => ({
          id: evt.id,
          title: evt.title,
          date: new Date(evt.eventDate).toLocaleDateString([], { day: '2-digit', month: 'short' }),
          time: evt.eventTime,
          venue: evt.location
        })),
        recentFiles: recentResources.map(res => ({
          name: res.filename,
          size: `${(res.sizeBytes / (1024 * 1024)).toFixed(1)} MB`
        })),
        activityLog: recentActivities.map(act => ({
          text: act.details,
          time: new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }))
      }
    });
  } catch (error) {
    next(error);
  }
});

// Fetch student academic overview (Results, GPA, CGPA)
router.get('/student/:studentId', protect, async (req, res, next) => {
  try {
    const { studentId } = req.params;

    // Verify authorized access (students can only fetch their own records)
    if (req.user.role === 'student' && req.user.id !== studentId) {
      return res.status(403).json({ status: 'error', message: 'Forbidden: You cannot access another student\'s records.' });
    }

    const registrations = await prisma.courseRegistration.findMany({
      where: { studentProfileId: studentId },
      include: { course: true }
    });

    const results = await prisma.result.findMany({
      where: { studentProfileId: studentId },
      include: {
        course: { select: { title: true } },
        academicYear: true,
        semester: true
      }
    });

    // Group results by courseCode for quick lookup
    const resultsMap = {};
    results.forEach(r => {
      resultsMap[r.courseCode] = r;
    });

    let totalCredits = 0;
    let totalGpaPoints = 0;
    let gradedCoursesCount = 0;

    const formattedCourses = registrations.map(r => {
      const resVal = resultsMap[r.courseCode];
      if (resVal) {
        totalCredits += r.course?.creditHours || 3;
        totalGpaPoints += resVal.gpa * (r.course?.creditHours || 3);
        gradedCoursesCount++;
        return {
          code: r.courseCode,
          title: r.course?.title || '',
          credits: r.course?.creditHours || 3,
          ca: resVal.caScore,
          exam: resVal.examScore,
          total: resVal.totalScore,
          grade: resVal.grade,
          status: resVal.totalScore >= 50 ? 'Pass' : 'Fail',
          academicYear: resVal.academicYear?.name || '',
          semester: resVal.semester?.name || ''
        };
      } else {
        return {
          code: r.courseCode,
          title: r.course?.title || '',
          credits: r.course?.creditHours || 3,
          ca: null,
          exam: null,
          total: null,
          grade: '-',
          status: 'Pending',
          academicYear: '',
          semester: ''
        };
      }
    });

    const currentGPA = gradedCoursesCount > 0 ? parseFloat((totalGpaPoints / totalCredits).toFixed(2)) : null;
    const cGPA = currentGPA;
    const totalCreditsEarned = totalCredits;

    // Academic History Grouped by Term
    const historyTerms = {};
    results.forEach(r => {
      const termName = `Level ${studentId.includes('2026') ? '300' : '100'} - ${r.semester?.name || '1st Semester'}`;
      if (!historyTerms[termName]) {
        historyTerms[termName] = {
          semester: termName,
          coursesCount: 0,
          credits: 0,
          gpaPoints: 0
        };
      }
      const courseCredits = 3;
      historyTerms[termName].coursesCount += 1;
      historyTerms[termName].credits += courseCredits;
      historyTerms[termName].gpaPoints += r.gpa * courseCredits;
    });

    const academicHistory = Object.values(historyTerms).map(term => {
      const termGpa = term.credits > 0 ? parseFloat((term.gpaPoints / term.credits).toFixed(2)) : null;
      return {
        semester: term.semester,
        coursesCount: term.coursesCount,
        credits: term.credits,
        gpa: termGpa,
        cgpa: termGpa,
        status: 'Good Standing'
      };
    });

    // If no registrations exist yet, return a clean empty payload
    if (registrations.length === 0) {
      return res.status(200).json({
        status: 'success',
        data: {
          currentSemesterCourses: [],
          academicHistory: [],
          cGPA: null,
          currentGPA: null,
          totalCreditsEarned: 0
        }
      });
    }

    const pastResults = results.map(r => {
      const isLevel300 = studentId.includes('2026');
      const level = isLevel300 ? 'Level 300' : 'Level 100';
      return {
        code: r.courseCode,
        title: r.course?.title || '',
        credits: 3,
        ca: r.caScore,
        exam: r.examScore,
        total: r.totalScore,
        grade: r.grade,
        status: r.totalScore >= 50 ? 'Pass' : 'Fail',
        semester: r.semester?.name || '1st Semester',
        level: level
      };
    });

    return res.status(200).json({
      status: 'success',
      data: {
        currentSemesterCourses: formattedCourses,
        academicHistory: academicHistory.length > 0 ? academicHistory : [
          { semester: `Level ${studentId.includes('2026') ? '300' : '100'} - 1st Semester`, coursesCount: formattedCourses.length, credits: totalCredits, gpa: currentGPA, cgpa: cGPA, status: 'Good Standing' }
        ],
        pastResults,
        cGPA,
        currentGPA,
        totalCreditsEarned
      }
    });
  } catch (error) {
    next(error);
  }
});

// Fetch lecturer's assigned courses
router.get('/lecturer/courses', protect, authorize('lecturer', 'admin', 'hod'), async (req, res, next) => {
  try {
    const lecturerId = req.user.id;

    const assignments = await prisma.courseAssignment.findMany({
      where: { lecturerProfileId: lecturerId },
      include: {
        course: {
          include: {
            _count: {
              select: { registrations: true }
            },
            timetable: {
              where: { lecturerProfileId: lecturerId }
            }
          }
        }
      }
    });

    const courses = assignments.map(a => {
      const course = a.course;
      const timetableSlots = course?.timetable || [];
      
      const meetingDays = timetableSlots.map(t => t.dayOfWeek).join(', ') || 'Not Scheduled';
      const venue = timetableSlots.map(t => t.room).join(', ') || 'Not Assigned';
      const deliveryMode = timetableSlots.map(t => t.deliveryMode).join(', ') || 'Face-to-Face';

      return {
        code: a.courseCode,
        title: course?.title || '',
        programme: course?.programmeName || 'Computer Science',
        level: course?.level || 'L-100',
        semester: course?.semesterName || '1st Semester',
        creditHours: course?.creditHours || 3,
        registeredStudentsCount: course?._count?.registrations || 0,
        timetable: timetableSlots.map(t => `${t.dayOfWeek} ${t.startTime}-${t.endTime} (${t.room})`),
        meetingDays,
        venue,
        deliveryMode
      };
    });

    return res.status(200).json({
      status: 'success',
      data: courses
    });
  } catch (error) {
    next(error);
  }
});

// Fetch all student marks enrolled in a course (Lecturer view)
router.get('/lecturer/courses/:courseCode/students', protect, authorize('lecturer', 'admin', 'hod'), async (req, res, next) => {
  try {
    const { courseCode } = req.params;

    const course = await prisma.course.findUnique({
      where: { code: courseCode }
    });

    if (!course) {
      return res.status(404).json({ status: 'error', message: 'Course not found' });
    }

    // Fetch all attendance sessions for this course
    const sessions = await prisma.attendanceSession.findMany({
      where: { courseCode },
      select: { id: true, date: true, venue: true, duration: true, weekNumber: true, meetingNumber: true }
    });
    const sessionIds = sessions.map(s => s.id);

    // Fetch course assignments for calculating assignment average
    const assignments = await prisma.assignment.findMany({
      where: { courseCode },
      select: { id: true, maxPoints: true }
    });
    const assignmentIds = assignments.map(a => a.id);

    const registrations = await prisma.courseRegistration.findMany({
      where: { courseCode },
      include: {
        student: {
          include: {
            user: {
              select: {
                name: true,
                email: true,
                profilePhoto: true,
                phone: true,
                status: true
              }
            },
            programme: {
              select: { name: true }
            },
            results: {
              include: {
                course: { select: { title: true } },
                semester: true
              }
            },
            caRecords: {
              where: { courseCode }
            },
            attendanceRecords: {
              where: { sessionId: { in: sessionIds } },
              include: { session: true }
            },
            registrations: {
              include: { course: true }
            },
            assignmentSubmissions: {
              where: { assignmentId: { in: assignmentIds } },
              include: { assignment: true }
            }
          }
        }
      }
    });

    const formattedStudents = registrations.map(r => {
      const s = r.student;
      const courseResult = s.results.find(res => res.courseCode === courseCode);
      
      // Compute CA breakdown from ContinuousAssessment table or defaults
      const caMap = {};
      s.caRecords.forEach(c => {
        caMap[c.type] = c.scoreObtained;
      });

      const t1 = caMap['Test 1'] !== undefined ? caMap['Test 1'] : (courseResult ? Math.round(courseResult.caScore * 0.15) : 0);
      const t2 = caMap['Test 2'] !== undefined ? caMap['Test 2'] : (courseResult ? Math.round(courseResult.caScore * 0.15) : 0);
      const quiz = caMap['Quiz'] !== undefined ? caMap['Quiz'] : (courseResult ? Math.round(courseResult.caScore * 0.15) : 0);
      const lab = caMap['Lab'] !== undefined ? caMap['Lab'] : (courseResult ? Math.round(courseResult.caScore * 0.25) : 0);
      const practical = caMap['Practical'] !== undefined ? caMap['Practical'] : 0;
      const project = caMap['Project'] !== undefined ? caMap['Project'] : (courseResult ? Math.round(courseResult.caScore * 0.30) : 0);

      const caTotal = courseResult ? Math.min(40, courseResult.caScore) : Math.min(40, t1 + t2 + quiz + lab + practical + project);
      const examScore = courseResult ? Math.min(60, courseResult.examScore) : 0;
      const totalScore = courseResult ? courseResult.totalScore : Math.min(100, caTotal + examScore);
      const grade = courseResult ? courseResult.grade : '-';
      const gpaVal = courseResult ? courseResult.gpa : 0.0;

      // Calculate CGPA across all student results
      let totalGpaPts = 0;
      let totalCreds = 0;
      s.results.forEach(res => {
        totalGpaPts += res.gpa * 3;
        totalCreds += 3;
      });
      const cgpa = totalCreds > 0 ? parseFloat((totalGpaPts / totalCreds).toFixed(2)) : 0.0;

      // Attendance summary for this course
      const totalSessionsCount = sessions.length;
      let presentCount = 0;
      let absentCount = 0;
      let lateCount = 0;
      let excusedCount = 0;

      const recordMap = {};
      s.attendanceRecords.forEach(att => {
        recordMap[att.sessionId] = att;
      });

      const historyLog = sessions.map(sess => {
        const rec = recordMap[sess.id];
        const status = rec ? rec.status : 'Absent';
        if (status === 'Present') presentCount++;
        else if (status === 'Late') lateCount++;
        else if (status === 'Excused') excusedCount++;
        else absentCount++;

        return {
          id: sess.id,
          date: new Date(sess.date).toLocaleDateString([], { day: '2-digit', month: 'short', year: 'numeric' }),
          venue: sess.venue,
          weekNumber: sess.weekNumber,
          meetingNumber: sess.meetingNumber,
          status,
          timestamp: rec ? new Date(rec.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : null
        };
      });

      const attPercentage = totalSessionsCount > 0 
        ? Math.round(((presentCount + lateCount + excusedCount) / totalSessionsCount) * 100)
        : 100;

      // Current semester registered courses for student profile view
      const currentSemesterCourses = s.registrations
        .filter(reg => !reg.course?.semesterName || reg.course?.semesterName === course.semesterName)
        .map(reg => ({
          code: reg.courseCode,
          title: reg.course?.title || ''
        }));

      return {
        id: s.id,
        name: s.user?.name || '',
        email: s.user?.email || '',
        phone: s.user?.phone || 'N/A',
        photo: s.user?.profilePhoto || null,
        programme: s.programme?.name || course.programmeName || 'BSc. Computer Science',
        level: s.level,
        semester: course.semesterName || '1st Semester',
        status: s.user?.status || 'Active',
        gpa: cgpa,
        cgpa: cgpa,
        ca: caTotal,
        exam: examScore,
        total: totalScore,
        grade,
        gpaVal,
        isSubmitted: !!courseResult,
        t1,
        t2,
        quiz,
        lab,
        practical,
        project,
        attendance: attPercentage,
        attendanceSummary: {
          totalSessions: totalSessionsCount,
          present: presentCount,
          absent: absentCount,
          late: lateCount,
          excused: excusedCount,
          percentage: attPercentage,
          history: historyLog
        },
        registeredCourses: currentSemesterCourses.length > 0 ? currentSemesterCourses : s.registrations.map(reg => ({
          code: reg.courseCode,
          title: reg.course?.title || ''
        }))
      };
    });

    return res.status(200).json({
      status: 'success',
      data: formattedStudents
    });
  } catch (error) {
    next(error);
  }
});

// Upload or edit marks (CA components + Exam score)
router.post('/scores', protect, authorize('lecturer', 'admin'), async (req, res, next) => {
  try {
    const { 
      studentProfileId, 
      courseCode, 
      t1, 
      t2, 
      quiz, 
      lab, 
      practical, 
      project, 
      caScore, 
      examScore 
    } = req.body;

    if (!studentProfileId || !courseCode) {
      return res.status(400).json({ status: 'error', message: 'Student ID and course code are required.' });
    }

    // Compute CA Score (Max 40 marks; Attendance marks excluded)
    let computedCA = 0;
    if (caScore !== undefined && caScore !== null) {
      computedCA = Math.min(40, Math.max(0, parseFloat(caScore)));
    } else {
      computedCA = Math.min(40, Math.max(0, 
        (parseFloat(t1) || 0) + 
        (parseFloat(t2) || 0) + 
        (parseFloat(quiz) || 0) + 
        (parseFloat(lab) || 0) + 
        (parseFloat(practical) || 0) + 
        (parseFloat(project) || 0)
      ));
    }

    const computedExam = Math.min(60, Math.max(0, parseFloat(examScore) || 0));
    const totalScore = Math.min(100, Math.max(0, computedCA + computedExam));

    // Calculate Grade and GPA based on standard KSTU grading system
    let grade = 'F';
    let gpa = 0.0;

    if (totalScore >= 80) { grade = 'A+'; gpa = 4.0; }
    else if (totalScore >= 75) { grade = 'A'; gpa = 3.75; }
    else if (totalScore >= 70) { grade = 'A-'; gpa = 3.5; }
    else if (totalScore >= 65) { grade = 'B+'; gpa = 3.25; }
    else if (totalScore >= 60) { grade = 'B'; gpa = 3.0; }
    else if (totalScore >= 55) { grade = 'C+'; gpa = 2.5; }
    else if (totalScore >= 50) { grade = 'C'; gpa = 2.0; }
    else if (totalScore >= 45) { grade = 'D'; gpa = 1.5; }
    else { grade = 'F'; gpa = 0.0; }

    // Fetch active academic year and semester
    const academicYear = await prisma.academicYear.findFirst({ orderBy: { id: 'desc' } });
    const semester = await prisma.semester.findFirst({ where: { academicYearId: academicYear.id } });

    // Upsert CA Component records into ContinuousAssessment table
    const caComponents = [
      { type: 'Test 1', score: parseFloat(t1) || 0, maxScore: 5 },
      { type: 'Test 2', score: parseFloat(t2) || 0, maxScore: 5 },
      { type: 'Quiz', score: parseFloat(quiz) || 0, maxScore: 5 },
      { type: 'Lab', score: parseFloat(lab) || 0, maxScore: 10 },
      { type: 'Practical', score: parseFloat(practical) || 0, maxScore: 5 },
      { type: 'Project', score: parseFloat(project) || 0, maxScore: 10 }
    ];

    for (const comp of caComponents) {
      const existing = await prisma.continuousAssessment.findFirst({
        where: { studentProfileId, courseCode, type: comp.type }
      });
      if (existing) {
        await prisma.continuousAssessment.update({
          where: { id: existing.id },
          data: { scoreObtained: comp.score, maxScore: comp.maxScore }
        });
      } else {
        await prisma.continuousAssessment.create({
          data: {
            studentProfileId,
            courseCode,
            type: comp.type,
            scoreObtained: comp.score,
            maxScore: comp.maxScore
          }
        });
      }
    }

    const result = await prisma.result.upsert({
      where: {
        studentProfileId_courseCode_academicYearId_semesterId: {
          studentProfileId,
          courseCode,
          academicYearId: academicYear.id,
          semesterId: semester.id
        }
      },
      update: {
        caScore: computedCA,
        examScore: computedExam,
        totalScore,
        grade,
        gpa
      },
      create: {
        studentProfileId,
        courseCode,
        academicYearId: academicYear.id,
        semesterId: semester.id,
        caScore: computedCA,
        examScore: computedExam,
        totalScore,
        grade,
        gpa
      }
    });

    await createNotification(
      studentProfileId,
      'Grades / CA Updated',
      `Your marks for course ${courseCode} have been updated (Grade: ${grade}, Total: ${totalScore}).`,
      'academic'
    ).catch(e => console.error(e));

    return res.status(200).json({
      status: 'success',
      message: 'Marks updated successfully',
      data: result
    });
  } catch (error) {
    next(error);
  }
});

// Fetch available courses for registration (Student)
router.get('/courses/available', protect, authorize('student', 'course_rep'), async (req, res, next) => {
  try {
    const studentProfile = await prisma.studentProfile.findUnique({
      where: { id: req.user.id }
    });
    if (!studentProfile) {
      return res.status(404).json({ status: 'error', message: 'Student profile not found' });
    }

    // Find all courses in student's department
    const allCourses = await prisma.course.findMany({
      where: { departmentId: studentProfile.departmentId }
    });

    // Find already registered courses
    const registrations = await prisma.courseRegistration.findMany({
      where: { studentProfileId: req.user.id },
      select: { courseCode: true }
    });
    const registeredCodes = registrations.map(r => r.courseCode);

    // Available courses are those not registered yet
    const available = allCourses.filter(c => !registeredCodes.includes(c.code)).map(c => ({
      code: c.code,
      title: c.title,
      creditHours: c.creditHours,
      level: c.level,
      semester: c.semesterName,
      programme: c.programmeName
    }));

    return res.status(200).json({ status: 'success', data: available });
  } catch (error) {
    next(error);
  }
});

// Register student for courses
router.post('/courses/register', protect, authorize('student', 'course_rep'), async (req, res, next) => {
  try {
    const { courseCodes } = req.body;
    if (!courseCodes || !Array.isArray(courseCodes) || courseCodes.length === 0) {
      return res.status(400).json({ status: 'error', message: 'Course codes array is required' });
    }

    const studentProfileId = req.user.id;

    // Perform upserts in a transaction to prevent duplicates
    await prisma.$transaction(
      courseCodes.map(code => 
        prisma.courseRegistration.upsert({
          where: {
            studentProfileId_courseCode: {
              studentProfileId,
              courseCode: code
            }
          },
          update: {},
          create: {
            studentProfileId,
            courseCode: code
          }
        })
      )
    );

    return res.status(200).json({ status: 'success', message: 'Courses registered successfully' });
  } catch (error) {
    next(error);
  }
});

// Fetch student's registered courses list
router.get('/courses/registered', protect, authorize('student', 'course_rep'), async (req, res, next) => {
  try {
    const studentProfileId = req.user.id;

    const registrations = await prisma.courseRegistration.findMany({
      where: { studentProfileId },
      include: {
        course: true
      }
    });

    const formatted = registrations.map(r => ({
      code: r.courseCode,
      title: r.course?.title || '',
      creditHours: r.course?.creditHours || 3,
      level: r.course?.level || 'L-100',
      semester: r.course?.semesterName || '1st Semester',
      programme: r.course?.programmeName || 'Computer Science'
    }));

    return res.status(200).json({ status: 'success', data: formatted });
  } catch (error) {
    next(error);
  }
});

// Register a full semester (automatically registers all matching curriculum courses)
router.post('/semester/register', protect, authorize('student', 'course_rep'), async (req, res, next) => {
  try {
    const { activeSemester } = getSystemSettings();
    const semesterName = activeSemester;

    const studentProfileId = req.user.id;

    // Fetch student profile including programme
    const student = await prisma.studentProfile.findUnique({
      where: { id: studentProfileId },
      include: { programme: true }
    });

    if (!student) {
      return res.status(404).json({ status: 'error', message: 'Student profile not found' });
    }

    // Find all courses assigned to this programme, level, and semester
    const matchingCourses = await prisma.course.findMany({
      where: {
        programmeName: student.programme.name,
        level: student.level,
        semesterName: semesterName
      }
    });

    if (matchingCourses.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: `No curriculum courses found for ${student.programme.name}, ${student.level}, and ${semesterName}.`
      });
    }

    // Register all matching courses in a transaction
    await prisma.$transaction(
      matchingCourses.map(course =>
        prisma.courseRegistration.upsert({
          where: {
            studentProfileId_courseCode: {
              studentProfileId,
              courseCode: course.code
            }
          },
          update: {},
          create: {
            studentProfileId,
            courseCode: course.code
          }
        })
      )
    );

    return res.status(200).json({
      status: 'success',
      message: `Successfully registered for all courses in ${semesterName}`,
      data: matchingCourses
    });
  } catch (error) {
    next(error);
  }
});

// Fetch lecturer dashboard stats
router.get('/lecturer/stats', protect, authorize('lecturer', 'admin', 'hod'), async (req, res, next) => {
  try {
    const lecturerId = req.user.id;

    // Get assigned courses
    const assignments = await prisma.courseAssignment.findMany({
      where: { lecturerProfileId: lecturerId },
      include: {
        course: {
          include: {
            _count: {
              select: { registrations: true }
            }
          }
        }
      }
    });

    const courseCodes = assignments.map(a => a.courseCode);
    const activeCoursesCount = assignments.length;

    // Total unique students enrolled in all courses assigned to this lecturer
    let totalStudentsCount = 0;
    if (courseCodes.length > 0) {
      const uniqueStudentsResult = await prisma.courseRegistration.groupBy({
        by: ['studentProfileId'],
        where: {
          courseCode: { in: courseCodes }
        }
      });
      totalStudentsCount = uniqueStudentsResult.length;
    }

    // Course resources uploaded by this lecturer
    const resourcesCount = await prisma.learningResource.count({
      where: { uploaderId: lecturerId }
    });

    // Recent resources uploaded by this lecturer
    const recentResources = await prisma.learningResource.findMany({
      where: { uploaderId: lecturerId },
      take: 5,
      orderBy: { uploadedAt: 'desc' }
    });

    // Recent announcements relevant to lecturers
    const recentAnnouncements = await prisma.announcement.findMany({
      where: {
        OR: [
          { authorId: lecturerId },
          { targetAudience: 'all' },
          { targetAudience: 'lecturers' }
        ]
      },
      take: 5,
      orderBy: { createdAt: 'desc' }
    });

    // Recent activities (from AuditLog)
    const recentActivities = await prisma.auditLog.findMany({
      where: { userId: lecturerId },
      take: 5,
      orderBy: { timestamp: 'desc' }
    });

    // Formatted courses detail
    const coursesDetail = assignments.map(a => {
      const course = a.course;
      return {
        code: a.courseCode,
        title: course?.title || '',
        level: course?.level || 'L-100',
        semester: course?.semesterName || '1st Semester',
        students: course?._count?.registrations || 0
      };
    });

    return res.status(200).json({
      status: 'success',
      data: {
        activeCoursesCount,
        totalStudentsCount,
        resourcesCount,
        assessmentsDueCount: 0,
        coursesDetail,
        recentAnnouncements: recentAnnouncements.map(ann => ({
          course: 'Bulletin',
          title: ann.title,
          date: new Date(ann.createdAt).toLocaleDateString([], { day: '2-digit', month: 'short' })
        })),
        recentResources: recentResources.map(r => ({
          course: r.courseCode,
          name: r.filename,
          type: r.mimeType.includes('pdf') ? 'pdf' : 'code'
        })),
        recentActivities: recentActivities.map(act => ({
          text: act.details,
          time: new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }))
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;
