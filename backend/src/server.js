import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import authRoutes from './routes/auth.js';
import eventRoutes from './routes/events.js';
import courseRepRoutes from './routes/courseRep.js';
import attendanceRoutes from './routes/attendance.js';
import hodRoutes from './routes/hod.js';
import adminRoutes from './routes/admin.js';
import announcementRoutes from './routes/announcements.js';
import resourceRoutes from './routes/resources.js';
import timetableRoutes from './routes/timetable.js';
import academicRoutes from './routes/academics.js';
import notificationRoutes from './routes/notifications.js';
import publicContentRoutes from './routes/publicContent.js';
import assignmentRoutes from './routes/assignment.js';
import { errorHandler } from './middleware/errorHandler.js';
import { checkDbConnection } from './config/db.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for local development only
const allowedOrigins = ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:3000'];
if (process.env.FRONTEND_URL) {
  allowedOrigins.push(process.env.FRONTEND_URL);
}

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin) || origin.startsWith('http://localhost:')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploads
app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'COMPSSA KsTU Digital Platform Backend API'
  });
});

// Register routes
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/course-rep', courseRepRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/hod', hodRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/timetable', timetableRoutes);
app.use('/api/academics', academicRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/public-content', publicContentRoutes);
app.use('/api/assignments', assignmentRoutes);

// Global error handler middleware
app.use(errorHandler);

// Start server and check database connection
app.listen(PORT, async () => {
  console.log(`[Server] COMPSSA API running on port ${PORT}`);
  
  // Verify database connection state
  await checkDbConnection();
});

export default app;
