import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { prisma } from '../config/prisma.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { storageService } from '../services/storageService.js';

const router = express.Router();

// Multer storage engine configuration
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
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB file limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.pdf', '.doc', '.docx', '.ppt', '.pptx', '.xls', '.xlsx', '.png', '.jpg', '.jpeg', '.zip'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDFs, documents, slides, images, or ZIPs are allowed.'));
    }
  }
});

// Fetch learning resources with dynamic filtering, search, and student enrollment check
router.get('/', protect, async (req, res, next) => {
  try {
    const { courseCode, category, search, uploaderId } = req.query;

    const whereClause = {};
    if (courseCode) whereClause.courseCode = courseCode;
    if (category) whereClause.category = category;
    if (uploaderId) whereClause.uploaderId = uploaderId;
    
    if (search) {
      whereClause.OR = [
        { title: { contains: search } },
        { filename: { contains: search } }
      ];
    }

    // Role-based visibility check: Student must be enrolled in the course department
    if (req.user.role === 'student') {
      const studentProfile = await prisma.studentProfile.findUnique({
        where: { id: req.user.id }
      });
      
      if (!studentProfile) {
        return res.status(403).json({ status: 'error', message: 'Access Denied: Student profile not found' });
      }

      if (courseCode) {
        const course = await prisma.course.findFirst({
          where: {
            code: courseCode,
            departmentId: studentProfile.departmentId
          }
        });
        if (!course) {
          return res.status(403).json({ status: 'error', message: 'Access Denied: You are not enrolled in this course' });
        }
      } else {
        whereClause.course = { departmentId: studentProfile.departmentId };
      }
    }

    const resources = await prisma.learningResource.findMany({
      where: whereClause,
      orderBy: { uploadedAt: 'desc' },
      include: {
        course: {
          select: {
            title: true,
            level: true,
            semesterName: true
          }
        },
        uploader: {
          select: {
            name: true
          }
        }
      }
    });

    return res.status(200).json({
      status: 'success',
      data: resources
    });
  } catch (error) {
    next(error);
  }
});

// Upload a new resource (Admin, HOD, and Lecturers only)
router.post('/upload', protect, authorize('admin', 'hod', 'lecturer'), upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ status: 'error', message: 'No file uploaded' });
    }

    const { title, category, courseCode, description } = req.body;

    if (!title || !category || !courseCode) {
      await storageService.deleteFile(req.file.filename);
      return res.status(400).json({ status: 'error', message: 'Title, category, and courseCode are required' });
    }

    const course = await prisma.course.findUnique({
      where: { code: courseCode }
    });
    if (!course) {
      await storageService.deleteFile(req.file.filename);
      return res.status(400).json({ status: 'error', message: 'Course code does not exist' });
    }

    const resource = await prisma.learningResource.create({
      data: {
        title,
        description: description || null,
        filename: req.file.filename,
        category,
        courseCode,
        sizeBytes: req.file.size,
        mimeType: req.file.mimetype,
        uploaderId: req.user.id
      }
    });

    return res.status(201).json({
      status: 'success',
      message: 'Learning resource uploaded successfully',
      data: resource
    });
  } catch (error) {
    next(error);
  }
});

// Download/Stream a learning resource
router.get('/download/:id', protect, async (req, res, next) => {
  try {
    const { id } = req.params;

    const resource = await prisma.learningResource.findUnique({
      where: { id: parseInt(id) }
    });

    if (!resource) {
      return res.status(404).json({ status: 'error', message: 'Learning resource not found' });
    }

    // Role-based download visibility check
    if (req.user.role === 'student') {
      const studentProfile = await prisma.studentProfile.findUnique({
        where: { id: req.user.id }
      });
      if (!studentProfile) {
        return res.status(403).json({ status: 'error', message: 'Access Denied: Student profile not found' });
      }
      
      const course = await prisma.course.findFirst({
        where: {
          code: resource.courseCode,
          departmentId: studentProfile.departmentId
        }
      });
      if (!course) {
        return res.status(403).json({ status: 'error', message: 'Access Denied: You are not enrolled in this course' });
      }
    }

    const filePath = storageService.getFilePath(resource.filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ status: 'error', message: 'Physical file not found on storage' });
    }

    // Increment download count
    await prisma.learningResource.update({
      where: { id: resource.id },
      data: { downloadCount: { increment: 1 } }
    });

    res.download(filePath, resource.title + path.extname(resource.filename));
  } catch (error) {
    next(error);
  }
});

// Update a resource details and/or replace its file
router.put('/:id', protect, authorize('admin', 'hod', 'lecturer'), upload.single('file'), async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, category, description } = req.body;

    const resource = await prisma.learningResource.findUnique({
      where: { id: parseInt(id) }
    });

    if (!resource) {
      if (req.file) {
        await storageService.deleteFile(req.file.filename);
      }
      return res.status(404).json({ status: 'error', message: 'Learning resource not found' });
    }

    // Check edit authorization
    if (req.user.role !== 'admin' && req.user.role !== 'hod' && resource.uploaderId !== req.user.id) {
      if (req.file) {
        await storageService.deleteFile(req.file.filename);
      }
      return res.status(403).json({ status: 'error', message: 'Access Denied: Only the uploader or admin can edit this resource' });
    }

    const updateData = {};
    if (title) updateData.title = title;
    if (category) updateData.category = category;
    if (description !== undefined) updateData.description = description;

    if (req.file) {
      // Remove old file
      await storageService.deleteFile(resource.filename);
      // Link new file details
      updateData.filename = req.file.filename;
      updateData.sizeBytes = req.file.size;
      updateData.mimeType = req.file.mimetype;
    }

    const updated = await prisma.learningResource.update({
      where: { id: resource.id },
      data: updateData
    });

    return res.status(200).json({
      status: 'success',
      message: 'Learning resource updated successfully',
      data: updated
    });
  } catch (error) {
    next(error);
  }
});

// Delete a learning resource
router.delete('/:id', protect, authorize('admin', 'hod', 'lecturer'), async (req, res, next) => {
  try {
    const { id } = req.params;

    const resource = await prisma.learningResource.findUnique({
      where: { id: parseInt(id) }
    });

    if (!resource) {
      return res.status(404).json({ status: 'error', message: 'Learning resource not found' });
    }

    // Check delete authorization
    if (req.user.role !== 'admin' && req.user.role !== 'hod' && resource.uploaderId !== req.user.id) {
      return res.status(403).json({ status: 'error', message: 'Access Denied: Only the uploader or admin can delete this resource' });
    }

    // Delete the file from filesystem
    await storageService.deleteFile(resource.filename);

    // Delete database record
    await prisma.learningResource.delete({
      where: { id: resource.id }
    });

    return res.status(200).json({
      status: 'success',
      message: 'Learning resource deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

export default router;
