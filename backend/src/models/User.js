import { prisma } from '../config/prisma.js';
import bcrypt from 'bcryptjs';

export const User = {
  /**
   * Find user by email
   * @param {string} email 
   * @returns {Promise<object|null>}
   */
  async findByEmail(email) {
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        studentProfile: {
          include: {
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
      }
    });

    if (!user) return null;

    // Map properties to match legacy database structure
    const isCourseRep = user.studentProfile?.isCourseRep ? 1 : 0;
    
    let department = 'General';
    if (user.studentProfile?.department?.name) {
      department = user.studentProfile.department.name;
    } else if (user.lecturerProfile?.department?.name) {
      department = user.lecturerProfile.department.name;
    } else if (user.hodProfile?.department?.name) {
      department = user.hodProfile.department.name;
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      password_hash: user.passwordHash,
      role: user.role,
      is_course_rep: isCourseRep,
      department,
      profile_photo: user.profilePhoto,
      status: user.status,
      phone: user.phone,
      address: user.address,
      emergencyContact: user.emergencyContact,
      admissionYear: user.studentProfile?.admissionYear,
      expectedGraduationYear: user.studentProfile?.expectedGraduationYear,
      created_at: user.createdAt,
      last_login: user.lastLogin
    };
  },

  /**
   * Find user by id
   * @param {string} id 
   * @returns {Promise<object|null>}
   */
  async findById(id) {
    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        studentProfile: {
          include: {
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
      }
    });

    if (!user) return null;

    const isCourseRep = user.studentProfile?.isCourseRep ? 1 : 0;
    
    let department = 'General';
    if (user.studentProfile?.department?.name) {
      department = user.studentProfile.department.name;
    } else if (user.lecturerProfile?.department?.name) {
      department = user.lecturerProfile.department.name;
    } else if (user.hodProfile?.department?.name) {
      department = user.hodProfile.department.name;
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      is_course_rep: isCourseRep,
      department,
      profile_photo: user.profilePhoto,
      status: user.status,
      phone: user.phone,
      address: user.address,
      emergencyContact: user.emergencyContact,
      admissionYear: user.studentProfile?.admissionYear,
      expectedGraduationYear: user.studentProfile?.expectedGraduationYear,
      created_at: user.createdAt,
      last_login: user.lastLogin
    };
  },

  /**
   * Update last login timestamp
   * @param {string} id 
   * @returns {Promise<void>}
   */
  async updateLastLogin(id) {
    await prisma.user.update({
      where: { id },
      data: { lastLogin: new Date() }
    });
  },

  /**
   * Compare passwords
   * @param {string} plainPassword 
   * @param {string} hashedPassword 
   * @returns {Promise<boolean>}
   */
  async comparePassword(plainPassword, hashedPassword) {
    return bcrypt.compare(plainPassword, hashedPassword);
  }
};
export default User;
