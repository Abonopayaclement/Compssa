import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { prisma } from '../config/prisma.js';
import bcrypt from 'bcryptjs';
import { createNotification } from '../utils/notifications.js';

// Login Endpoint
export const login = async (req, res, next) => {
  const { email, password, rememberMe } = req.body;

  try {
    // 1. Input Validation
    if (!email || !password) {
      return res.status(400).json({ status: 'error', message: 'Email and password are required' });
    }

    // Basic email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ status: 'error', message: 'Invalid email format' });
    }

    // 2. Fetch User
    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(401).json({ status: 'error', message: 'Invalid credentials' });
    }

    // 3. Check Account Status
    if (user.status !== 'Active') {
      return res.status(403).json({ 
        status: 'error', 
        message: 'Your account is inactive. Please contact an administrator.' 
      });
    }

    // 4. Verify Password
    const isPasswordValid = await User.comparePassword(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({ status: 'error', message: 'Invalid credentials' });
    }

    // 5. Update Last Login
    await User.updateLastLogin(user.id);

    // 6. Generate Token
    const userPayload = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      is_course_rep: user.is_course_rep,
      department: user.department,
      profile_photo: user.profile_photo,
      status: user.status
    };

    // Remember Me: 30 days token, otherwise 1 day
    const tokenExpiry = rememberMe ? '30d' : '1d';
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'compssa_secret_jwt_key_2026',
      { expiresIn: tokenExpiry }
    );

    return res.status(200).json({
      status: 'success',
      message: 'Login successful',
      token,
      user: userPayload
    });
  } catch (error) {
    next(error);
  }
};

// Profile Endpoint
export const getProfile = async (req, res, next) => {
  try {
    // req.user has been populated by the protect middleware (including full fields)
    const { id, name, email, role, is_course_rep, department, profile_photo, status, created_at, last_login } = req.user;
    
    return res.status(200).json({
      status: 'success',
      user: { id, name, email, role, is_course_rep, department, profile_photo, status, created_at, last_login }
    });
  } catch (error) {
    next(error);
  }
};

// Password Reset Architecture (Placeholder Only)
export const requestPasswordReset = async (req, res, next) => {
  const { email } = req.body;
  try {
    if (!email) {
      return res.status(400).json({ status: 'error', message: 'Email address is required' });
    }

    // Standard email check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ status: 'error', message: 'Invalid email format' });
    }

    // Mock check if user exists
    const user = await User.findByEmail(email);
    if (!user) {
      // Return 200 even if user doesn't exist for security reasons (prevent email harvesting)
      return res.status(200).json({
        status: 'success',
        message: 'If the email matches a registered account, a password reset link will be sent shortly.'
      });
    }

    // Placeholder logging for the architecture integration
    console.log(`[Password Reset Placeholder] Request received for email: ${email}. Reset token generated.`);

    return res.status(200).json({
      status: 'success',
      message: 'If the email matches a registered account, a password reset link will be sent shortly.'
    });
  } catch (error) {
    next(error);
  }
};

// Public User Registration Endpoint
export const register = async (req, res, next) => {
  const { id, firstName, middleName, lastName, email, password, phone, role, department, programme, level } = req.body;

  try {
    // 1. Inputs Check
    if (!id || !firstName || !lastName || !email || !password || !role || !department) {
      return res.status(400).json({ status: 'error', message: 'First name, last name, email, ID, password, and department are required.' });
    }

    const roleStr = role.toLowerCase();
    
    // Strict Role Validation (HOD and Admin cannot self-register)
    if (roleStr !== 'student' && roleStr !== 'lecturer' && roleStr !== 'course_rep') {
      return res.status(400).json({ 
        status: 'error', 
        message: 'Only Students, Lecturers, and Course Representatives can register accounts.' 
      });
    }

    if ((roleStr === 'student' || roleStr === 'course_rep') && (!programme || !level)) {
      return res.status(400).json({ 
        status: 'error', 
        message: 'Programme and Academic Level are required for Student/Course Rep registration.' 
      });
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ status: 'error', message: 'Invalid email address format.' });
    }

    // Password strength check (min 6 characters)
    if (password.length < 6) {
      return res.status(400).json({ 
        status: 'error', 
        message: 'Password is too weak. It must be at least 6 characters long.' 
      });
    }

    // 2. Prevent Duplicate Account
    const checkDup = await prisma.user.findFirst({
      where: {
        OR: [
          { id },
          { email }
        ]
      }
    });

    if (checkDup) {
      return res.status(409).json({ 
        status: 'error', 
        message: 'A user account with this ID or Email is already registered in the system.' 
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    const isCourseRepVal = roleStr === 'course_rep';
    const finalRole = (roleStr === 'student' || roleStr === 'course_rep') ? 'student' : 'lecturer';
    
    // Determine user status: HOD must approve lecturers, but students/reps are Active immediately
    const accountStatus = finalRole === 'student' ? 'Active' : 'Inactive';

    // Construct full name
    const name = `${firstName} ${middleName ? middleName + ' ' : ''}${lastName}`.trim();

    // 3. Database transaction to create User and associated profiles safely
    await prisma.$transaction(async (tx) => {
      await tx.user.create({
        data: {
          id,
          name,
          email,
          passwordHash: password_hash,
          role: finalRole,
          status: accountStatus,
          phone
        }
      });

      // Find or create department
      let dept = await tx.department.findUnique({ where: { name: department } });
      if (!dept) {
        dept = await tx.department.create({ data: { name: department } });
      }
      const deptId = dept.id;

      if (finalRole === 'student') {
        // Find or create programme
        let prog = await tx.programme.findUnique({ where: { name: programme } });
        if (!prog) {
          prog = await tx.programme.create({ 
            data: { 
              name: programme,
              departmentId: deptId
            } 
          });
        }
        const progId = prog.id;

        // Auto-calculate admission year and expected graduation year
        let admissionYear = 2025;
        const levelInt = parseInt(level.replace('L-', '')) || 100;
        const yearIndex = (levelInt / 100) - 1;
        admissionYear = 2025 - yearIndex;

        let duration = 4;
        const lowerProg = programme.toLowerCase();
        if (lowerProg.includes('hnd')) {
          duration = 3;
        } else if (lowerProg.includes('diploma')) {
          duration = 2;
        }
        const expectedGraduationYear = admissionYear + duration;

        await tx.studentProfile.create({
          data: {
            id,
            isCourseRep: isCourseRepVal,
            level: level,
            programmeId: progId,
            departmentId: deptId,
            admissionYear,
            expectedGraduationYear
          }
        });

      } else if (finalRole === 'lecturer') {
        await tx.lecturerProfile.create({
          data: {
            id,
            departmentId: deptId
          }
        });
      }
    });

    if (finalRole === 'student') {
      await createNotification(
        id,
        'Welcome to COMPSSA!',
        'Your student portal registration is complete. Explore your academic records and learning resources.',
        'academic'
      ).catch(e => console.error(e));
    }

    const successMessage = finalRole === 'student'
      ? 'Your account has been registered successfully! You can now log in.'
      : 'Your account has been registered successfully! It is pending HOD approval before login.';

    return res.status(201).json({
      status: 'success',
      message: successMessage
    });
  } catch (error) {
    next(error);
  }
};

// Upload profile photo
export const uploadProfilePhoto = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ status: 'error', message: 'No image file uploaded' });
    }

    const userId = req.user.id;
    const filename = req.file.filename;
    
    // Update user in database
    await prisma.user.update({
      where: { id: userId },
      data: { profilePhoto: filename }
    });

    return res.status(200).json({
      status: 'success',
      message: 'Profile photo uploaded successfully',
      imageUrl: `http://localhost:5000/uploads/${filename}`,
      filename
    });
  } catch (error) {
    next(error);
  }
};

// Update profile details
export const updateProfileDetails = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { profile_photo, phone, address, emergencyContact, oldPassword, newPassword } = req.body;

    const updateData = {};
    if (profile_photo !== undefined) updateData.profilePhoto = profile_photo;
    if (phone !== undefined) updateData.phone = phone;
    if (address !== undefined) updateData.address = address;
    if (emergencyContact !== undefined) updateData.emergencyContact = emergencyContact;

    // Handle Password Change
    if (newPassword) {
      if (!oldPassword) {
        return res.status(400).json({ status: 'error', message: 'Current password is required to change password.' });
      }
      const user = await prisma.user.findUnique({ where: { id: userId } });
      const isOldValid = await bcrypt.compare(oldPassword, user.passwordHash);
      if (!isOldValid) {
        return res.status(400).json({ status: 'error', message: 'Current password is incorrect.' });
      }
      const salt = await bcrypt.genSalt(10);
      updateData.passwordHash = await bcrypt.hash(newPassword, salt);
    }

    if (Object.keys(updateData).length > 0) {
      await prisma.user.update({
        where: { id: userId },
        data: updateData
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Profile details updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

