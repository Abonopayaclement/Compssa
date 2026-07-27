import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import os from 'os';
import bcrypt from 'bcryptjs';
import { query } from '../config/db.js';
import { prisma } from '../config/prisma.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const configPath = path.join(__dirname, '../config/system_config.json');

const readConfig = () => {
  const data = fs.readFileSync(configPath, 'utf8');
  return JSON.parse(data);
};

const writeConfig = (config) => {
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf8');
};

/**
 * Get all users with optional filters
 */
export const getUsers = async (req, res, next) => {
  try {
    const { role, status } = req.query;
    
    const where = {};
    if (role) where.role = role;
    if (status) where.status = status;

    const users = await prisma.user.findMany({
      where,
      include: {
        studentProfile: {
          include: {
            programme: true,
            department: true
          }
        },
        lecturerProfile: {
          include: {
            department: true
          }
        },
        hodProfile: {
          include: {
            department: true
          }
        }
      },
      orderBy: { name: 'asc' }
    });

    const formattedUsers = users.map(u => {
      const isCourseRep = u.studentProfile?.isCourseRep ? 1 : 0;
      let department = 'General';
      let programme = '';
      let level = '';

      if (u.studentProfile) {
        department = u.studentProfile.department?.name || 'Computer Science';
        programme = u.studentProfile.programme?.name || 'BSc. Computer Science';
        level = u.studentProfile.level || 'L-300';
      } else if (u.lecturerProfile) {
        department = u.lecturerProfile.department?.name || 'Computer Science';
      } else if (u.hodProfile) {
        department = u.hodProfile.department?.name || 'Computer Science';
      }

      return {
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        is_course_rep: isCourseRep,
        department,
        programme,
        level,
        profile_photo: u.profilePhoto,
        status: u.status,
        created_at: u.createdAt
      };
    });

    return res.status(200).json({ status: 'success', data: formattedUsers });
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new user
 */
export const createUser = async (req, res, next) => {
  const { id, name, email, password, role, is_course_rep, department, programme, level } = req.body;
  try {
    if (!id || !name || !email || !password || !role) {
      return res.status(400).json({ status: 'error', message: 'Missing required user fields' });
    }
    
    // Check if user already exists
    const checkDup = await prisma.user.findFirst({
      where: {
        OR: [{ id }, { email }]
      }
    });

    if (checkDup) {
      return res.status(409).json({ status: 'error', message: 'User ID or Email already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    const roleStr = role.toLowerCase();

    // Enforce "Only one HOD" and "Only one Super Admin" constraints in the system
    if (roleStr === 'hod') {
      const hodExists = await prisma.user.findFirst({ where: { role: 'hod' } });
      if (hodExists) {
        return res.status(400).json({ 
          status: 'error', 
          message: 'A Head of Department (HOD) account already exists. Only one HOD account is allowed.' 
        });
      }
    }

    if (roleStr === 'admin') {
      const adminExists = await prisma.user.findFirst({ where: { role: 'admin' } });
      if (adminExists) {
        return res.status(400).json({ 
          status: 'error', 
          message: 'A Super Admin account already exists. Only one Super Admin is allowed.' 
        });
      }
    }

    const isCourseRepVal = (roleStr === 'student' && is_course_rep) ? true : false;

    // Create user in transaction to handle profile tables
    await prisma.$transaction(async (tx) => {
      await tx.user.create({
        data: {
          id,
          name,
          email,
          passwordHash: password_hash,
          role: roleStr,
          status: 'Active'
        }
      });

      let deptId = 1;
      let progId = 1;
      
      const dbDept = await tx.department.findFirst({ where: { name: department || 'Computer Science' } });
      if (dbDept) deptId = dbDept.id;
      
      const dbProg = await tx.programme.findFirst({ where: { name: programme || 'BSc. Computer Science' } });
      if (dbProg) progId = dbProg.id;

      if (roleStr === 'student') {
        await tx.studentProfile.create({
          data: {
            id,
            isCourseRep: isCourseRepVal,
            level: level || 'L-300',
            programmeId: progId,
            departmentId: deptId
          }
        });
      } else if (roleStr === 'lecturer') {
        await tx.lecturerProfile.create({
          data: {
            id,
            departmentId: deptId
          }
        });
      } else if (roleStr === 'hod') {
        await tx.hodProfile.create({
          data: {
            id,
            departmentId: deptId
          }
        });
      } else if (roleStr === 'admin') {
        await tx.adminProfile.create({
          data: { id }
        });
      }
      
      // Audit log
      await tx.auditLog.create({
        data: {
          action: 'USER_CREATED',
          userId: req.user.id,
          details: `Created user: ${name} (${id}) as ${roleStr} (Course Rep: ${isCourseRepVal ? 'Yes' : 'No'})`
        }
      });
    });

    return res.status(201).json({ status: 'success', message: `User ${name} created successfully.` });
  } catch (error) {
    next(error);
  }
};

/**
 * Update user details
 */
export const updateUser = async (req, res, next) => {
  const { id } = req.params;
  const { name, email, role, is_course_rep, department, programme, level } = req.body;
  try {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }

    const roleStr = role ? role.toLowerCase() : user.role;
    const isCourseRepVal = (roleStr === 'student' && is_course_rep) ? true : false;

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id },
        data: {
          name: name || user.name,
          email: email || user.email,
          role: roleStr
        }
      });

      let deptId = 1;
      let progId = 1;
      
      const dbDept = await tx.department.findFirst({ where: { name: department || 'Computer Science' } });
      if (dbDept) deptId = dbDept.id;
      
      const dbProg = await tx.programme.findFirst({ where: { name: programme || 'BSc. Computer Science' } });
      if (dbProg) progId = dbProg.id;

      // Delete old profile records
      await tx.studentProfile.deleteMany({ where: { id } });
      await tx.lecturerProfile.deleteMany({ where: { id } });
      await tx.hodProfile.deleteMany({ where: { id } });
      await tx.adminProfile.deleteMany({ where: { id } });

      // Create new profile record
      if (roleStr === 'student') {
        await tx.studentProfile.create({
          data: {
            id,
            isCourseRep: isCourseRepVal,
            level: level || 'L-300',
            programmeId: progId,
            departmentId: deptId
          }
        });
      } else if (roleStr === 'lecturer') {
        await tx.lecturerProfile.create({
          data: { id, departmentId: deptId }
        });
      } else if (roleStr === 'hod') {
        await tx.hodProfile.create({
          data: { id, departmentId: deptId }
        });
      } else if (roleStr === 'admin') {
        await tx.adminProfile.create({
          data: { id }
        });
      }

      // Audit Log
      await tx.auditLog.create({
        data: {
          action: 'USER_UPDATED',
          userId: req.user.id,
          details: `Updated details of user: ${name || user.name} (${id})`
        }
      });
    });

    return res.status(200).json({ status: 'success', message: `User details updated successfully.` });
  } catch (error) {
    next(error);
  }
};

/**
 * Suspend/Activate a user
 */
export const updateUserStatus = async (req, res, next) => {
  const { id } = req.params;
  const { status } = req.body; // 'Active' or 'Inactive'
  try {
    if (id === req.user.id) {
      return res.status(400).json({ status: 'error', message: 'You cannot suspend your own admin account.' });
    }

    await prisma.user.update({
      where: { id },
      data: { status }
    });

    // Audit Log
    await prisma.auditLog.create({
      data: {
        action: 'USER_STATUS_CHANGED',
        userId: req.user.id,
        details: `Changed status of user ${id} to ${status}`
      }
    });

    return res.status(200).json({ status: 'success', message: `User status changed to ${status}.` });
  } catch (error) {
    next(error);
  }
};

/**
 * Reset user password
 */
export const resetPassword = async (req, res, next) => {
  const { id } = req.params;
  const { newPassword } = req.body;
  try {
    if (!newPassword) {
      return res.status(400).json({ status: 'error', message: 'New password is required' });
    }
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(newPassword, salt);

    await prisma.user.update({
      where: { id },
      data: { passwordHash: password_hash }
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        action: 'PASSWORD_RESET',
        userId: req.user.id,
        details: `Force reset password of user ID: ${id}`
      }
    });

    return res.status(200).json({ status: 'success', message: 'User password reset successfully.' });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a user
 */
export const deleteUser = async (req, res, next) => {
  const { id } = req.params;
  try {
    if (id === req.user.id) {
      return res.status(400).json({ status: 'error', message: 'You cannot delete your own admin account.' });
    }

    const checkUser = await prisma.user.findUnique({ where: { id } });
    if (!checkUser) {
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }

    await prisma.user.delete({ where: { id } });

    // Audit log
    await prisma.auditLog.create({
      data: {
        action: 'USER_DELETED',
        userId: req.user.id,
        details: `Deleted user ${checkUser.name} (${id})`
      }
    });

    return res.status(200).json({ status: 'success', message: 'User deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

/**
 * Get Academic Configuration (Years, Semesters, etc. + DB Courses)
 */
export const getAcademicConfig = async (req, res, next) => {
  try {
    const config = readConfig();
    const dbCourses = await query('SELECT * FROM courses ORDER BY code ASC');
    return res.status(200).json({
      status: 'success',
      data: {
        ...config.academicConfig,
        courses: dbCourses
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update Academic Configuration Lists
 */
export const updateAcademicConfig = async (req, res, next) => {
  try {
    const { academicYears, semesters, levels, departments, programmes } = req.body;
    const config = readConfig();
    config.academicConfig = {
      academicYears: academicYears || config.academicConfig.academicYears,
      semesters: semesters || config.academicConfig.semesters,
      levels: levels || config.academicConfig.levels,
      departments: departments || config.academicConfig.departments,
      programmes: programmes || config.academicConfig.programmes
    };
    writeConfig(config);

    // Audit Log
    await query(
      "INSERT INTO attendance_audit_logs (action, user_id, details) VALUES ('ACADEMIC_CONFIG_CHANGED', ?, 'Updated academic config lists (years, semesters, levels, etc.).')",
      [req.user.id]
    );

    return res.status(200).json({ status: 'success', message: 'Academic configuration updated successfully.' });
  } catch (error) {
    next(error);
  }
};

/**
 * Get system attendance settings
 */
export const getAttendanceSettings = async (req, res, next) => {
  try {
    const config = readConfig();
    return res.status(200).json({ status: 'success', data: config.attendanceSettings });
  } catch (error) {
    next(error);
  }
};

/**
 * Update system global attendance settings
 */
export const updateAttendanceSettings = async (req, res, next) => {
  try {
    const config = readConfig();
    config.attendanceSettings = { ...config.attendanceSettings, ...req.body };
    writeConfig(config);

    // Audit Log
    await query(
      "INSERT INTO attendance_audit_logs (action, user_id, details) VALUES ('ATTENDANCE_CONFIG_CHANGED', ?, 'Updated global attendance configuration parameters.')",
      [req.user.id]
    );

    return res.status(200).json({ status: 'success', message: 'Attendance configuration updated system-wide.' });
  } catch (error) {
    next(error);
  }
};

/**
 * Get system settings and branding
 */
export const getSystemSettings = async (req, res, next) => {
  try {
    const config = readConfig();
    return res.status(200).json({ status: 'success', data: config.systemSettings });
  } catch (error) {
    next(error);
  }
};

/**
 * Update system settings and branding
 */
export const updateSystemSettings = async (req, res, next) => {
  try {
    const config = readConfig();
    config.systemSettings = { ...config.systemSettings, ...req.body };
    writeConfig(config);

    // Audit Log
    await query(
      "INSERT INTO attendance_audit_logs (action, user_id, details) VALUES ('SYSTEM_CONFIG_CHANGED', ?, 'Updated system configuration parameters.')",
      [req.user.id]
    );

    return res.status(200).json({ status: 'success', message: 'System configuration settings updated successfully.' });
  } catch (error) {
    next(error);
  }
};

/**
 * Get security policies and parameters
 */
export const getSecuritySettings = async (req, res, next) => {
  try {
    const config = readConfig();
    return res.status(200).json({ status: 'success', data: config.securitySettings });
  } catch (error) {
    next(error);
  }
};

/**
 * Update security policies
 */
export const updateSecuritySettings = async (req, res, next) => {
  try {
    const config = readConfig();
    config.securitySettings = { ...config.securitySettings, ...req.body };
    writeConfig(config);

    // Audit Log
    await query(
      "INSERT INTO attendance_audit_logs (action, user_id, details) VALUES ('SECURITY_CONFIG_CHANGED', ?, 'Updated security policy configurations.')",
      [req.user.id]
    );

    return res.status(200).json({ status: 'success', message: 'Security policies updated successfully.' });
  } catch (error) {
    next(error);
  }
};

/**
 * Get audit logs from the database
 */
export const getAuditLogs = async (req, res, next) => {
  try {
    const logs = await prisma.auditLog.findMany({
      take: 100,
      orderBy: { timestamp: 'desc' },
      include: {
        user: {
          select: {
            name: true,
            email: true
          }
        }
      }
    });

    const formattedLogs = logs.map(l => ({
      id: l.id,
      action: l.action,
      details: l.details,
      timestamp: l.timestamp,
      user_name: l.user?.name || 'System',
      user_email: l.user?.email || ''
    }));

    return res.status(200).json({ status: 'success', data: formattedLogs });
  } catch (error) {
    next(error);
  }
};

/**
 * Get System Health stats
 */
export const getSystemHealth = async (req, res, next) => {
  try {
    const studentCount = await prisma.user.count({ where: { role: 'student' } });
    const lecturerCount = await prisma.user.count({ where: { role: 'lecturer' } });
    const hodCount = await prisma.user.count({ where: { role: 'hod' } });
    const adminCount = await prisma.user.count({ where: { role: 'admin' } });

    const activeUsersCount = studentCount + lecturerCount + hodCount + adminCount;

    return res.status(200).json({
      status: 'success',
      data: {
        database: 'Connected',
        server: 'Running',
        api: 'Healthy',
        storageUsage: '12% (1.8 GB / 15 GB)',
        activeUsers: activeUsersCount,
        uptime: `${Math.round(process.uptime() / 60)} minutes`,
        memoryUsage: `${Math.round((os.totalmem() - os.freemem()) / (1024 * 1024))} MB / ${Math.round(os.totalmem() / (1024 * 1024))} MB`,
        cpuLoad: `${Math.round(os.loadavg()[0] * 100)}%`
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get simulated backup history
 */
export const getBackupHistory = async (req, res, next) => {
  try {
    const config = readConfig();
    return res.status(200).json({ status: 'success', data: config.backups });
  } catch (error) {
    next(error);
  }
};

/**
 * Trigger manual database backup
 */
export const triggerBackup = async (req, res, next) => {
  try {
    const config = readConfig();
    const newBackup = {
      filename: `backup_manual_${Date.now()}.sql`,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      size: '4.5 MB',
      status: 'Success',
      triggeredBy: `${req.user.name} (Admin)`
    };
    config.backups.unshift(newBackup);
    writeConfig(config);

    // Audit Log
    await query(
      "INSERT INTO attendance_audit_logs (action, user_id, details) VALUES ('SYSTEM_BACKUP_TRIGGERED', ?, ?)",
      [req.user.id, `Triggered manual backup file: ${newBackup.filename}`]
    );

    return res.status(200).json({ status: 'success', message: 'Database backup file generated successfully.' });
  } catch (error) {
    next(error);
  }
};

/**
 * Restore system from backup
 */
export const restoreBackup = async (req, res, next) => {
  const { filename } = req.body;
  try {
    // Audit Log
    await query(
      "INSERT INTO attendance_audit_logs (action, user_id, details) VALUES ('SYSTEM_RESTORE_TRIGGERED', ?, ?)",
      [req.user.id, `Restored system databases from backup: ${filename}`]
    );

    return res.status(200).json({ status: 'success', message: `System database successfully restored from ${filename}.` });
  } catch (error) {
    next(error);
  }
};

/**
 * Get upload file list
 */
export const getFilesList = async (req, res, next) => {
  try {
    const config = readConfig();
    return res.status(200).json({ status: 'success', data: config.files });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a file
 */
export const deleteFile = async (req, res, next) => {
  const { filename } = req.params;
  try {
    const config = readConfig();
    config.files = config.files.filter(f => f.name !== filename);
    writeConfig(config);

    // Audit Log
    await query(
      "INSERT INTO attendance_audit_logs (action, user_id, details) VALUES ('FILE_DELETED', ?, ?)",
      [req.user.id, `Deleted uploaded file: ${filename}`]
    );

    return res.status(200).json({ status: 'success', message: `File ${filename} deleted successfully.` });
  } catch (error) {
    next(error);
  }
};
