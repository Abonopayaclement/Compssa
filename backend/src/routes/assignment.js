import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { prisma } from '../config/prisma.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { storageService } from '../services/storageService.js';

const router = express.Router();

// Configure multer file upload using storageService
const multerStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = storageService.getFilePath('').replace(/[/\\]$/, '');
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

const upload = multer({
  storage: multerStorage,
  limits: { fileSize: 25 * 1024 * 1024 } // 25MB upload limit
});

// GET all assignments for a course
router.get('/course/:courseCode', protect, async (req, res, next) => {
  try {
    const { courseCode } = req.params;
    const isStudent = req.user.role === 'student';

    const assignments = await prisma.assignment.findMany({
      where: { courseCode },
      include: {
        submissions: {
          where: isStudent ? { studentId: req.user.id } : undefined,
          include: {
            student: {
              include: {
                user: { select: { name: true, profilePhoto: true } },
                programme: { select: { name: true } }
              }
            }
          },
          orderBy: { submittedAt: 'desc' }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const enrollments = await prisma.courseRegistration.findMany({
      where: { courseCode },
      include: {
        student: {
          include: {
            user: { select: { name: true, profilePhoto: true } },
            programme: { select: { name: true } }
          }
        }
      }
    });

    const totalStudentsCount = enrollments.length > 0 ? enrollments.length : 35;
    const now = new Date();

    const enrichedAssignments = assignments.map(a => {
      const releaseDate = a.createdAt; // default or release date
      const deadlineDate = new Date(a.deadline);

      let category = 'Active';
      if (now > deadlineDate) {
        category = 'Past';
      }

      const submittedStudentIds = a.submissions.map(s => s.studentId);
      const submittedStudents = a.submissions.map(s => ({
        submissionId: s.id,
        studentId: s.studentId,
        studentName: s.student?.user?.name || '',
        programme: s.student?.programme?.name || 'BSc. Computer Science',
        level: s.student?.level || 'L-300',
        submittedAt: s.submittedAt,
        status: s.status,
        grade: s.grade,
        feedback: s.feedback,
        filename: s.filename,
        fileUrl: s.fileUrl,
        isLate: new Date(s.submittedAt) > deadlineDate
      }));

      const pendingStudents = enrollments
        .filter(e => !submittedStudentIds.includes(e.studentProfileId))
        .map(e => ({
          studentId: e.studentProfileId,
          studentName: e.student?.user?.name || '',
          programme: e.student?.programme?.name || 'BSc. Computer Science',
          level: e.student?.level || ''
        }));

      const gradedScores = a.submissions.filter(s => s.grade !== null && s.grade !== undefined).map(s => s.grade);
      const avgScore = gradedScores.length > 0 ? parseFloat((gradedScores.reduce((acc, val) => acc + val, 0) / gradedScores.length).toFixed(1)) : null;
      const highestScore = gradedScores.length > 0 ? Math.max(...gradedScores) : null;
      const lowestScore = gradedScores.length > 0 ? Math.min(...gradedScores) : null;

      return {
        ...a,
        totalStudentsCount,
        submissionsCount: a.submissions.length,
        pendingCount: Math.max(0, totalStudentsCount - a.submissions.length),
        submissionProgress: totalStudentsCount > 0 ? Math.round((a.submissions.length / totalStudentsCount) * 100) : 0,
        avgScore,
        highestScore,
        lowestScore,
        category,
        submittedStudents,
        pendingStudents
      };
    });

    return res.status(200).json({ status: 'success', data: enrichedAssignments });
  } catch (error) {
    next(error);
  }
});

// POST create assignment (Lecturer only)
router.post('/', protect, authorize('lecturer', 'hod', 'admin'), async (req, res, next) => {
  try {
    const { title, description, instructions, releaseDate, deadline, maxPoints, allowedTypes, maxSizeMb, courseCode, attachments } = req.body;
    
    if (!title || !deadline || !courseCode) {
      return res.status(400).json({ status: 'error', message: 'Title, deadline, and courseCode are required.' });
    }

    const assignment = await prisma.assignment.create({
      data: {
        title,
        description: description || instructions || null,
        deadline: new Date(deadline),
        maxPoints: parseInt(maxPoints) || 100,
        allowedTypes: allowedTypes || '.pdf,.doc,.docx,.ppt,.pptx,.txt,.zip,.rar,.jpg,.jpeg,.png',
        maxSizeMb: parseInt(maxSizeMb) || 10,
        courseCode
      }
    });

    // Create notifications for enrolled students
    const enrollments = await prisma.courseRegistration.findMany({
      where: { courseCode }
    });

    for (const enroll of enrollments) {
      await prisma.notification.create({
        data: {
          userId: enroll.studentProfileId,
          title: 'New Course Assignment Published',
          message: `New assignment "${title}" published for ${courseCode}. Deadline: ${new Date(deadline).toLocaleString()}`,
          category: 'academic'
        }
      }).catch(e => console.error(e));
    }

    return res.status(201).json({ status: 'success', message: 'Assignment created successfully', data: assignment });
  } catch (error) {
    next(error);
  }
});

// POST submit assignment (Student only)
router.post('/:assignmentId/submit', protect, authorize('student', 'course_rep'), upload.single('file'), async (req, res, next) => {
  try {
    const { assignmentId } = req.params;
    const studentId = req.user.id;

    if (!req.file) {
      return res.status(400).json({ status: 'error', message: 'No file uploaded.' });
    }

    const assignment = await prisma.assignment.findUnique({
      where: { id: parseInt(assignmentId) }
    });

    if (!assignment) {
      await storageService.deleteFile(req.file.filename);
      return res.status(404).json({ status: 'error', message: 'Assignment not found.' });
    }

    // Check deadline enforcement
    const now = new Date();
    if (now > new Date(assignment.deadline)) {
      await storageService.deleteFile(req.file.filename);
      return res.status(400).json({ status: 'error', message: 'The deadline for this assignment has passed. Submissions are closed.' });
    }

    // Validate size
    const fileSizeMb = req.file.size / (1024 * 1024);
    if (fileSizeMb > assignment.maxSizeMb) {
      await storageService.deleteFile(req.file.filename);
      return res.status(400).json({ status: 'error', message: `File size exceeds the limit of ${assignment.maxSizeMb}MB.` });
    }

    // Validate file type
    const ext = path.extname(req.file.originalname).toLowerCase();
    const allowed = assignment.allowedTypes.split(',').map(t => t.trim().toLowerCase());
    if (allowed.length > 0 && !allowed.includes(ext) && !allowed.includes('*')) {
      await storageService.deleteFile(req.file.filename);
      return res.status(400).json({ status: 'error', message: `File format ${ext} is not allowed. Supported formats: ${assignment.allowedTypes}` });
    }

    // Create or update submission
    const existing = await prisma.assignmentSubmission.findFirst({
      where: { assignmentId: parseInt(assignmentId), studentId }
    });

    if (existing) {
      await storageService.deleteFile(existing.filename).catch(() => {});
      const updated = await prisma.assignmentSubmission.update({
        where: { id: existing.id },
        data: {
          filename: req.file.filename,
          fileUrl: req.file.originalname,
          submittedAt: new Date(),
          status: 'Submitted'
        }
      });
      return res.status(200).json({ status: 'success', message: 'Submission updated successfully', data: updated });
    }

    const submission = await prisma.assignmentSubmission.create({
      data: {
        assignmentId: parseInt(assignmentId),
        studentId,
        filename: req.file.filename,
        fileUrl: req.file.originalname,
        status: 'Submitted'
      }
    });

    return res.status(201).json({ status: 'success', message: 'Assignment submitted successfully', data: submission });
  } catch (error) {
    if (req.file) {
      await storageService.deleteFile(req.file.filename).catch(() => {});
    }
    next(error);
  }
});

// DELETE student submission before deadline
router.delete('/submissions/:submissionId', protect, authorize('student', 'course_rep'), async (req, res, next) => {
  try {
    const { submissionId } = req.params;
    const studentId = req.user.id;

    const submission = await prisma.assignmentSubmission.findUnique({
      where: { id: parseInt(submissionId) },
      include: { assignment: true }
    });

    if (!submission) {
      return res.status(404).json({ status: 'error', message: 'Submission not found.' });
    }

    if (submission.studentId !== studentId) {
      return res.status(403).json({ status: 'error', message: 'Forbidden: Cannot delete other student submissions.' });
    }

    if (new Date() > new Date(submission.assignment.deadline)) {
      return res.status(400).json({ status: 'error', message: 'Deadline has passed. Submissions are read-only.' });
    }

    await storageService.deleteFile(submission.filename).catch(() => {});
    await prisma.assignmentSubmission.delete({
      where: { id: submission.id }
    });

    return res.status(200).json({ status: 'success', message: 'Submission deleted successfully.' });
  } catch (error) {
    next(error);
  }
});

// GET list of submissions for an assignment (Lecturer only)
router.get('/:assignmentId/submissions', protect, authorize('lecturer', 'hod', 'admin'), async (req, res, next) => {
  try {
    const { assignmentId } = req.params;
    const submissions = await prisma.assignmentSubmission.findMany({
      where: { assignmentId: parseInt(assignmentId) },
      include: {
        student: {
          include: {
            user: { select: { name: true, profilePhoto: true } },
            programme: { select: { name: true } }
          }
        }
      },
      orderBy: { submittedAt: 'desc' }
    });
    
    const formatted = submissions.map(s => ({
      id: s.id,
      studentId: s.studentId,
      studentName: s.student?.user?.name || '',
      photo: s.student?.user?.profilePhoto || null,
      programme: s.student?.programme?.name || 'BSc. Computer Science',
      level: s.student?.level || 'L-300',
      filename: s.filename,
      fileUrl: s.fileUrl,
      submittedAt: s.submittedAt,
      grade: s.grade,
      feedback: s.feedback,
      status: s.status
    }));

    return res.status(200).json({ status: 'success', data: formatted });
  } catch (error) {
    next(error);
  }
});

// PUT grade and feedback on a submission (Lecturer only)
router.put('/submissions/:submissionId/grade', protect, authorize('lecturer', 'hod', 'admin'), async (req, res, next) => {
  try {
    const { submissionId } = req.params;
    const { grade, feedback } = req.body;

    const submission = await prisma.assignmentSubmission.update({
      where: { id: parseInt(submissionId) },
      data: {
        grade: parseFloat(grade),
        feedback,
        status: 'Graded'
      },
      include: {
        assignment: true
      }
    });

    await prisma.notification.create({
      data: {
        userId: submission.studentId,
        title: 'Assignment Graded & Returned',
        message: `Your submission for "${submission.assignment?.title}" has been graded. Marks: ${grade}/${submission.assignment?.maxPoints}`,
        category: 'academic'
      }
    }).catch(e => console.error(e));

    return res.status(200).json({ status: 'success', message: 'Submission graded successfully', data: submission });
  } catch (error) {
    next(error);
  }
});

// Download student submission file
router.get('/submissions/download/:submissionId', protect, async (req, res, next) => {
  try {
    const { submissionId } = req.params;

    const submission = await prisma.assignmentSubmission.findUnique({
      where: { id: parseInt(submissionId) }
    });

    if (!submission) {
      return res.status(404).json({ status: 'error', message: 'Submission not found' });
    }

    if (req.user.role === 'student' && req.user.id !== submission.studentId) {
      return res.status(403).json({ status: 'error', message: 'Forbidden: Cannot access other student files' });
    }

    const filePath = storageService.getFilePath(submission.filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ status: 'error', message: 'File not found on storage server' });
    }

    res.download(filePath, submission.fileUrl);
  } catch (error) {
    next(error);
  }
});

// DELETE assignment (Lecturer only)
router.delete('/:id', protect, authorize('lecturer', 'hod', 'admin'), async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.assignmentSubmission.deleteMany({
      where: { assignmentId: parseInt(id) }
    });
    await prisma.assignment.delete({
      where: { id: parseInt(id) }
    });
    return res.status(200).json({ status: 'success', message: 'Assignment deleted successfully.' });
  } catch (error) {
    next(error);
  }
});

export default router;
