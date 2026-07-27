import { prisma } from './config/prisma.js';
import bcrypt from 'bcryptjs';

async function main() {
  console.log('--- Database Synchronization and Cleanup Script ---');

  // 1. Ensure the central "Computer Science" Department exists
  console.log('Ensuring central department exists...');
  let csDept = await prisma.department.findUnique({
    where: { name: 'Computer Science' }
  });
  if (!csDept) {
    csDept = await prisma.department.create({
      data: { name: 'Computer Science' }
    });
  }
  const deptId = csDept.id;
  console.log(`Central Department ID: ${deptId}`);

  // 2. Setup the 5 specific department programmes under Computer Science department
  console.log('Ensuring the 5 specific department programmes exist...');
  const targetProgrammes = [
    'B.Tech Computer Science',
    'HND Computer Science',
    'Diploma in Hardware & Networking',
    'Diploma in Information Technology',
    'Artificial Intelligence'
  ];

  const progMap = {};
  for (const name of targetProgrammes) {
    let prog = await prisma.programme.findUnique({ where: { name } });
    if (!prog) {
      prog = await prisma.programme.create({
        data: {
          name,
          departmentId: deptId
        }
      });
    } else if (prog.departmentId !== deptId) {
      prog = await prisma.programme.update({
        where: { id: prog.id },
        data: { departmentId: deptId }
      });
    }
    progMap[name] = prog.id;
    console.log(`Programme Verified: ${name} (ID: ${prog.id})`);
  }

  // 3. Re-route all student profiles to point to the central department and a valid programme
  console.log('Safely re-routing student profiles, lecturer profiles, and courses...');
  const defaultProgId = progMap['B.Tech Computer Science'];

  await prisma.studentProfile.updateMany({
    data: {
      departmentId: deptId,
      programmeId: defaultProgId
    }
  });

  await prisma.lecturerProfile.updateMany({
    data: { departmentId: deptId }
  });

  await prisma.hodProfile.updateMany({
    data: { departmentId: deptId }
  });

  await prisma.course.updateMany({
    data: { departmentId: deptId }
  });

  // 4. Delete other programmes and other departments
  console.log('Deleting other programmes...');
  await prisma.programme.deleteMany({
    where: { NOT: { name: { in: targetProgrammes } } }
  });

  console.log('Deleting other departments...');
  await prisma.department.deleteMany({
    where: { NOT: { id: deptId } }
  });

  // 5. Ensure academic term structures exist
  console.log('Ensuring academic year 2025/2026 and semesters exist...');
  const ay = await prisma.academicYear.upsert({
    where: { name: '2025/2026' },
    update: {},
    create: { name: '2025/2026' }
  });

  let sem1 = await prisma.semester.findFirst({
    where: { name: '1st Semester', academicYearId: ay.id }
  });
  if (!sem1) {
    sem1 = await prisma.semester.create({
      data: { name: '1st Semester', academicYearId: ay.id }
    });
  }

  let sem2 = await prisma.semester.findFirst({
    where: { name: '2nd Semester', academicYearId: ay.id }
  });
  if (!sem2) {
    sem2 = await prisma.semester.create({
      data: { name: '2nd Semester', academicYearId: ay.id }
    });
  }

  // 6. Clean up old courses and set up the new curriculum courses for each of the 5 programmes
  console.log('Re-seeding courses for all 5 programmes...');
  
  const curriculumCourses = [
    // B.Tech Computer Science Curriculum
    { code: 'BTC-101', title: 'Introduction to Computing', level: 'L-100', semesterName: '1st Semester', programmeName: 'B.Tech Computer Science' },
    { code: 'BTC-102', title: 'Programming Fundamentals', level: 'L-100', semesterName: '2nd Semester', programmeName: 'B.Tech Computer Science' },
    { code: 'BTC-201', title: 'Data Structures & Algorithms', level: 'L-200', semesterName: '1st Semester', programmeName: 'B.Tech Computer Science' },
    { code: 'BTC-202', title: 'Object Oriented Programming', level: 'L-200', semesterName: '2nd Semester', programmeName: 'B.Tech Computer Science' },
    { code: 'BTC-301', title: 'Software Engineering', level: 'L-300', semesterName: '1st Semester', programmeName: 'B.Tech Computer Science' },
    { code: 'BTC-303', title: 'Computer Networks', level: 'L-300', semesterName: '1st Semester', programmeName: 'B.Tech Computer Science' },
    { code: 'BTC-305', title: 'Database Systems', level: 'L-300', semesterName: '1st Semester', programmeName: 'B.Tech Computer Science' },
    { code: 'BTC-307', title: 'Web Application Development', level: 'L-300', semesterName: '1st Semester', programmeName: 'B.Tech Computer Science' },
    { code: 'BTC-302', title: 'Operating Systems', level: 'L-300', semesterName: '2nd Semester', programmeName: 'B.Tech Computer Science' },
    { code: 'BTC-401', title: 'Distributed Systems', level: 'L-400', semesterName: '1st Semester', programmeName: 'B.Tech Computer Science' },
    { code: 'BTC-402', title: 'Final Year Project', level: 'L-400', semesterName: '2nd Semester', programmeName: 'B.Tech Computer Science' },

    // HND Computer Science Curriculum
    { code: 'HND-101', title: 'Introduction to IT', level: 'L-100', semesterName: '1st Semester', programmeName: 'HND Computer Science' },
    { code: 'HND-102', title: 'C++ Programming', level: 'L-100', semesterName: '2nd Semester', programmeName: 'HND Computer Science' },
    { code: 'HND-201', title: 'Database Management', level: 'L-200', semesterName: '1st Semester', programmeName: 'HND Computer Science' },
    { code: 'HND-202', title: 'System Analysis & Design', level: 'L-200', semesterName: '2nd Semester', programmeName: 'HND Computer Science' },
    { code: 'HND-301', title: 'Web Development', level: 'L-300', semesterName: '1st Semester', programmeName: 'HND Computer Science' },
    { code: 'HND-302', title: 'Network Administration', level: 'L-300', semesterName: '2nd Semester', programmeName: 'HND Computer Science' },

    // Diploma in Hardware & Networking Curriculum
    { code: 'DHN-101', title: 'Basic Electronics', level: 'L-100', semesterName: '1st Semester', programmeName: 'Diploma in Hardware & Networking' },
    { code: 'DHN-102', title: 'PC Hardware Maintenance', level: 'L-100', semesterName: '2nd Semester', programmeName: 'Diploma in Hardware & Networking' },
    { code: 'DHN-201', title: 'Routing & Switching', level: 'L-200', semesterName: '1st Semester', programmeName: 'Diploma in Hardware & Networking' },
    { code: 'DHN-202', title: 'Network Security Essentials', level: 'L-200', semesterName: '2nd Semester', programmeName: 'Diploma in Hardware & Networking' },

    // Diploma in Information Technology Curriculum
    { code: 'DIT-101', title: 'Office Automation', level: 'L-100', semesterName: '1st Semester', programmeName: 'Diploma in Information Technology' },
    { code: 'DIT-102', title: 'Introduction to Web Design', level: 'L-100', semesterName: '2nd Semester', programmeName: 'Diploma in Information Technology' },
    { code: 'DIT-201', title: 'Database Applications', level: 'L-200', semesterName: '1st Semester', programmeName: 'Diploma in Information Technology' },
    { code: 'DIT-202', title: 'Information Systems', level: 'L-200', semesterName: '2nd Semester', programmeName: 'Diploma in Information Technology' },

    // Artificial Intelligence Curriculum
    { code: 'AI-101', title: 'Introduction to Artificial Intelligence', level: 'L-100', semesterName: '1st Semester', programmeName: 'Artificial Intelligence' },
    { code: 'AI-102', title: 'Python for AI', level: 'L-100', semesterName: '2nd Semester', programmeName: 'Artificial Intelligence' },
    { code: 'AI-201', title: 'Linear Algebra & Probability', level: 'L-200', semesterName: '1st Semester', programmeName: 'Artificial Intelligence' },
    { code: 'AI-202', title: 'Machine Learning Foundations', level: 'L-200', semesterName: '2nd Semester', programmeName: 'Artificial Intelligence' },
    { code: 'AI-301', title: 'Deep Learning & Neural Networks', level: 'L-300', semesterName: '1st Semester', programmeName: 'Artificial Intelligence' },
    { code: 'AI-302', title: 'Natural Language Processing', level: 'L-300', semesterName: '2nd Semester', programmeName: 'Artificial Intelligence' },
    { code: 'AI-401', title: 'Computer Vision', level: 'L-400', semesterName: '1st Semester', programmeName: 'Artificial Intelligence' },
    { code: 'AI-402', title: 'AI Ethics & Capstone Project', level: 'L-400', semesterName: '2nd Semester', programmeName: 'Artificial Intelligence' }
  ];

  // Clean registrations, assessments, attendance records first to avoid foreign key violations when modifying courses
  console.log('Clearing old course registration, result, and assessment records for sync...');
  await prisma.courseRegistration.deleteMany({});
  await prisma.result.deleteMany({});
  await prisma.continuousAssessment.deleteMany({});
  await prisma.attendanceRecord.deleteMany({});
  await prisma.attendanceSession.deleteMany({});
  await prisma.timetableSlot.deleteMany({});

  // Now delete other courses that are not in the curriculum list
  const allowedCodes = curriculumCourses.map(c => c.code);
  await prisma.course.deleteMany({
    where: { NOT: { code: { in: allowedCodes } } }
  });

  // Upsert all curriculum courses
  for (const c of curriculumCourses) {
    await prisma.course.upsert({
      where: { code: c.code },
      update: {
        title: c.title,
        departmentId: deptId,
        level: c.level,
        semesterName: c.semesterName,
        programmeName: c.programmeName
      },
      create: {
        code: c.code,
        title: c.title,
        departmentId: deptId,
        level: c.level,
        semesterName: c.semesterName,
        programmeName: c.programmeName
      }
    });
  }
  console.log(`Upserted ${curriculumCourses.length} courses.`);

  // 7. Ensure course assignments for lecturers exist
  console.log('Configuring course assignments for Mock Lecturer (EMP-LECT-001)...');
  // Let's assign our mock lecturer to teach B.Tech CS Level 300 1st Semester courses
  const assignedCourses = ['BTC-301', 'BTC-303', 'BTC-305', 'BTC-307'];
  for (const code of assignedCourses) {
    await prisma.courseAssignment.upsert({
      where: {
        courseCode_lecturerProfileId: {
          courseCode: code,
          lecturerProfileId: 'EMP-LECT-001'
        }
      },
      update: {},
      create: {
        courseCode: code,
        lecturerProfileId: 'EMP-LECT-001'
      }
    });
  }

  // 8. Ensure timetable slots exist
  console.log('Re-seeding timetable slots matching the new courses...');
  const newTimetableSlots = [
    { courseCode: 'BTC-301', lecturerProfileId: 'EMP-LECT-001', dayOfWeek: 'Monday', startTime: '08:30', endTime: '10:30', room: 'CS Lab 1', academicYearId: ay.id, semesterId: sem1.id },
    { courseCode: 'BTC-303', lecturerProfileId: 'EMP-LECT-001', dayOfWeek: 'Tuesday', startTime: '10:30', endTime: '12:30', room: 'CS Hall A', academicYearId: ay.id, semesterId: sem1.id },
    { courseCode: 'BTC-305', lecturerProfileId: 'EMP-LECT-001', dayOfWeek: 'Wednesday', startTime: '13:30', endTime: '15:30', room: 'CS Lab 2', academicYearId: ay.id, semesterId: sem1.id },
    { courseCode: 'BTC-307', lecturerProfileId: 'EMP-LECT-001', dayOfWeek: 'Thursday', startTime: '08:30', endTime: '11:30', room: 'CS Lab 1', academicYearId: ay.id, semesterId: sem1.id },
  ];

  for (const t of newTimetableSlots) {
    await prisma.timetableSlot.create({
      data: t
    });
  }

  // 9. Clean up mock events & announcements authorId in user table
  // Make sure authorId: EMP-HOD-001 exists as a HOD user
  const hodUser = await prisma.user.findUnique({ where: { id: 'EMP-HOD-001' } });
  if (hodUser) {
    await prisma.user.update({
      where: { id: 'EMP-HOD-001' },
      data: { role: 'hod', status: 'Active' }
    });
  }

  console.log('--- Database Synchronization and Cleanup Completed Successfully ---');
}

main()
  .catch((e) => {
    console.error('Error during database sync and cleanup:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
