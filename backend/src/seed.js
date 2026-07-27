import bcrypt from 'bcryptjs';
import { prisma } from './config/prisma.js';

const specializations = [
  'Programming & Software Engineering',
  'Artificial Intelligence & Machine Learning',
  'Data Science & Analytics',
  'Database & Information Systems',
  'Computer Networks',
  'Cybersecurity',
  'Web Development',
  'Mobile Application Development',
  'Cloud Computing & DevOps',
  'Computer Architecture',
  'Embedded Systems & IoT',
  'Hardware & Networking',
  'Operating Systems',
  'Human-Computer Interaction (HCI)',
  'Mathematics & Statistics',
  'Research & Innovation'
];

const ranks = [
  'Professor',
  'Associate Professor',
  'Senior Lecturer',
  'Lecturer',
  'Assistant Lecturer'
];

const programmesConfig = [
  { name: 'B.Tech Computer Science', prefix: 'BTC', duration: 4 },
  { name: 'Artificial Intelligence', prefix: 'AI', duration: 4 },
  { name: 'HND Computer Science', prefix: 'HND', duration: 3 },
  { name: 'Diploma in Hardware & Networking', prefix: 'DHN', duration: 2 },
  { name: 'Diploma in Information Technology', prefix: 'DIT', duration: 2 }
];

const lecturerTemplates = [
  { name: 'Prof. Kwabena Boateng', rank: 'Professor', specialization: 'Programming & Software Engineering' },
  { name: 'Dr. Ama Serwaa', rank: 'Senior Lecturer', specialization: 'Artificial Intelligence & Machine Learning' },
  { name: 'Prof. Emmanuel Osei', rank: 'Professor', specialization: 'Data Science & Analytics' },
  { name: 'Dr. John Mensah', rank: 'Associate Professor', specialization: 'Database & Information Systems' },
  { name: 'Mr. Kofi Asare', rank: 'Lecturer', specialization: 'Computer Networks' },
  { name: 'Dr. Patricia Osei', rank: 'Senior Lecturer', specialization: 'Cybersecurity' },
  { name: 'Mr. Isaac Koomson', rank: 'Lecturer', specialization: 'Web Development' },
  { name: 'Mrs. Janet Amoah', rank: 'Lecturer', specialization: 'Mobile Application Development' },
  { name: 'Mr. Ebenezer Mensah', rank: 'Lecturer', specialization: 'Cloud Computing & DevOps' },
  { name: 'Dr. Samuel Addo', rank: 'Senior Lecturer', specialization: 'Computer Architecture' },
  { name: 'Mr. Frank Oppong', rank: 'Assistant Lecturer', specialization: 'Embedded Systems & IoT' },
  { name: 'Mr. Charles Boadu', rank: 'Lecturer', specialization: 'Hardware & Networking' },
  { name: 'Dr. Stephen Owusu', rank: 'Associate Professor', specialization: 'Operating Systems' },
  { name: 'Mrs. Elizabeth Appiah', rank: 'Lecturer', specialization: 'Human-Computer Interaction (HCI)' },
  { name: 'Prof. Mary Hanson', rank: 'Professor', specialization: 'Mathematics & Statistics' },
  { name: 'Dr. Eric Agyemang', rank: 'Senior Lecturer', specialization: 'Research & Innovation' },
  // Duplicate specializations to reach exactly 32 lecturers (2 per specialization)
  { name: 'Dr. Agnes Frimpong', rank: 'Senior Lecturer', specialization: 'Programming & Software Engineering' },
  { name: 'Mr. Peter Antwi', rank: 'Lecturer', specialization: 'Artificial Intelligence & Machine Learning' },
  { name: 'Dr. Grace Ankrah', rank: 'Senior Lecturer', specialization: 'Data Science & Analytics' },
  { name: 'Mr. Richard Bekoe', rank: 'Lecturer', specialization: 'Database & Information Systems' },
  { name: 'Mr. Joseph Dwomoh', rank: 'Lecturer', specialization: 'Computer Networks' },
  { name: 'Mr. Daniel Appiah', rank: 'Assistant Lecturer', specialization: 'Cybersecurity' },
  { name: 'Mr. Thomas Kyeremeh', rank: 'Lecturer', specialization: 'Web Development' },
  { name: 'Mrs. Cynthia Arthur', rank: 'Lecturer', specialization: 'Mobile Application Development' },
  { name: 'Mr. Edward Boakye', rank: 'Lecturer', specialization: 'Cloud Computing & DevOps' },
  { name: 'Mr. George Gyamfi', rank: 'Assistant Lecturer', specialization: 'Computer Architecture' },
  { name: 'Mr. Timothy Hanson', rank: 'Lecturer', specialization: 'Embedded Systems & IoT' },
  { name: 'Mr. Bernard Nyarko', rank: 'Lecturer', specialization: 'Hardware & Networking' },
  { name: 'Mr. William Sarkodie', rank: 'Lecturer', specialization: 'Operating Systems' },
  { name: 'Mrs. Rebecca Donkor', rank: 'Lecturer', specialization: 'Human-Computer Interaction (HCI)' },
  { name: 'Mr. Philip Mensah', rank: 'Lecturer', specialization: 'Mathematics & Statistics' },
  { name: 'Dr. Lawrence Akoto', rank: 'Senior Lecturer', specialization: 'Research & Innovation' }
];

const studentFirstNames = ['James', 'John', 'Robert', 'Michael', 'William', 'David', 'Richard', 'Joseph', 'Thomas', 'Charles', 'Mary', 'Patricia', 'Jennifer', 'Linda', 'Elizabeth', 'Barbara', 'Susan', 'Jessica', 'Sarah', 'Karen', 'Nancy', 'Lisa', 'Betty', 'Margaret', 'Sandra', 'Ashley', 'Dorothy', 'Kimberly', 'Emily', 'Donna', 'Michelle', 'Carol', 'Amanda', 'Melissa', 'Deborah', 'Stephanie', 'Rebecca', 'Sharon', 'Laura', 'Cynthia'];
const studentLastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker', 'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores'];

const courseKeywords = {
  'programming': 'Programming & Software Engineering',
  'software': 'Programming & Software Engineering',
  'oop': 'Programming & Software Engineering',
  'java': 'Programming & Software Engineering',
  'c++': 'Programming & Software Engineering',
  'object oriented': 'Programming & Software Engineering',
  'data structures': 'Programming & Software Engineering',
  'algorithms': 'Programming & Software Engineering',
  'compilers': 'Programming & Software Engineering',
  'coding': 'Programming & Software Engineering',

  'artificial intelligence': 'Artificial Intelligence & Machine Learning',
  'machine learning': 'Artificial Intelligence & Machine Learning',
  'deep learning': 'Artificial Intelligence & Machine Learning',
  'neural': 'Artificial Intelligence & Machine Learning',
  'nlp': 'Artificial Intelligence & Machine Learning',
  'vision': 'Artificial Intelligence & Machine Learning',
  'intelligence': 'Artificial Intelligence & Machine Learning',

  'data science': 'Data Science & Analytics',
  'analytics': 'Data Science & Analytics',
  'probability': 'Data Science & Analytics',
  'statistics': 'Data Science & Analytics',
  'data mining': 'Data Science & Analytics',

  'database': 'Database & Information Systems',
  'dbms': 'Database & Information Systems',
  'sql': 'Database & Information Systems',
  'information systems': 'Database & Information Systems',

  'network': 'Computer Networks',
  'routing': 'Computer Networks',
  'switching': 'Computer Networks',
  'communication': 'Computer Networks',

  'cybersecurity': 'Cybersecurity',
  'security': 'Cybersecurity',
  'cryptography': 'Cybersecurity',
  'forensics': 'Cybersecurity',

  'web': 'Web Development',
  'html': 'Web Development',
  'internet': 'Web Development',

  'mobile': 'Mobile Application Development',
  'android': 'Mobile Application Development',
  'ios': 'Mobile Application Development',

  'cloud': 'Cloud Computing & DevOps',
  'devops': 'Cloud Computing & DevOps',
  'virtualization': 'Cloud Computing & DevOps',

  'architecture': 'Computer Architecture',
  'microprocessor': 'Computer Architecture',
  'hardware': 'Hardware & Networking',
  'pc maintenance': 'Hardware & Networking',
  'operating systems': 'Operating Systems',
  'os': 'Operating Systems',
  'human': 'Human-Computer Interaction (HCI)',
  'hci': 'Human-Computer Interaction (HCI)',
  'math': 'Mathematics & Statistics',
  'discrete': 'Mathematics & Statistics',
  'calculus': 'Mathematics & Statistics',
  'algebra': 'Mathematics & Statistics',
  'research': 'Research & Innovation',
  'methods': 'Research & Innovation',
  'project': 'Research & Innovation'
};

const courseNames = {
  1: {
    1: ['Introduction to Computing', 'College Algebra', 'Communication Skills', 'Introduction to IT & Ethics', 'Office Automation Systems'],
    2: ['Calculus & Analytic Geometry', 'Programming Fundamentals in C', 'Logic Design & Digital Circuits', 'Basic Electronics', 'PC Hardware Maintenance']
  },
  2: {
    1: ['Data Structures & Algorithms', 'Discrete Mathematics', 'Database Management Systems', 'System Analysis & Design', 'Data Communications & Networks'],
    2: ['Object Oriented Programming', 'Probability & Statistics', 'Software Engineering Principles', 'Web Technologies', 'Computer Architecture & Assembly']
  },
  3: {
    1: ['Advanced Database Systems', 'Network Routing & Switching', 'Operating Systems Concepts', 'Human-Computer Interaction', 'Research Methods & Technical Writing'],
    2: ['Mobile Application Development', 'Cloud Computing Technologies', 'Introduction to Cybersecurity', 'Formal Languages & Automata', 'Entrepreneurship in IT']
  },
  4: {
    1: ['Distributed Systems', 'Introduction to Artificial Intelligence', 'Machine Learning Foundations', 'Network Security & Cryptography', 'Final Year Project Phase 1'],
    2: ['Deep Learning & NLP', 'DevOps & Continuous Integration', 'Computer Vision & Robotics', 'Professional Ethics in Computing', 'Capstone Project Phase 2']
  }
};

async function main() {
  console.log('Starting Complete Academic Seeder...');

  // 1. Safe Truncation
  await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 0;');
  await prisma.auditLog.deleteMany({});
  await prisma.notification.deleteMany({});
  await prisma.announcement.deleteMany({});
  await prisma.event.deleteMany({});
  await prisma.learningResource.deleteMany({});
  await prisma.attendanceRecord.deleteMany({});
  await prisma.attendanceSession.deleteMany({});
  await prisma.result.deleteMany({});
  await prisma.continuousAssessment.deleteMany({});
  await prisma.courseRegistration.deleteMany({});
  await prisma.timetableSlot.deleteMany({});
  await prisma.courseAssignment.deleteMany({});
  await prisma.course.deleteMany({});
  await prisma.studentProfile.deleteMany({});
  await prisma.lecturerProfile.deleteMany({});
  await prisma.hodProfile.deleteMany({});
  await prisma.adminProfile.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.semester.deleteMany({});
  await prisma.academicYear.deleteMany({});
  await prisma.programme.deleteMany({});
  await prisma.department.deleteMany({});
  await prisma.specializationGroup.deleteMany({});
  await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 1;');

  console.log('Truncation complete.');

  // 2. Seed Specialization Groups
  console.log('Seeding Specialization Groups...');
  const specGroupsMap = {};
  for (const spec of specializations) {
    const group = await prisma.specializationGroup.create({
      data: { name: spec, description: `Specialization group for ${spec}` }
    });
    specGroupsMap[spec] = group.id;
  }

  // 3. Seed Departments & Programmes
  console.log('Seeding departments & programmes...');
  const csDept = await prisma.department.create({
    data: { name: 'Computer Science' }
  });
  const seDept = await prisma.department.create({
    data: { name: 'Software Engineering' }
  });
  const itDept = await prisma.department.create({
    data: { name: 'Information Technology' }
  });

  const progMap = {};
  for (const progConfig of programmesConfig) {
    const prog = await prisma.programme.create({
      data: {
        name: progConfig.name,
        departmentId: csDept.id
      }
    });
    progMap[progConfig.name] = prog.id;
  }

  // 4. Seed Academic Years & Semesters
  console.log('Seeding academic years & semesters...');
  const years = ['2022/2023', '2023/2024', '2024/2025', '2025/2026'];
  const semesterMap = {};
  let currentYearId = null;
  let currentSemesterId = null;

  for (const y of years) {
    const ay = await prisma.academicYear.create({ data: { name: y } });
    if (y === '2025/2026') currentYearId = ay.id;

    const s1 = await prisma.semester.create({
      data: { name: '1st Semester', academicYearId: ay.id }
    });
    const s2 = await prisma.semester.create({
      data: { name: '2nd Semester', academicYearId: ay.id }
    });

    semesterMap[`${y}_1`] = s1.id;
    semesterMap[`${y}_2`] = s2.id;

    if (y === '2025/2026') currentSemesterId = s1.id;
  }

  // 5. Seed Core users (HOD & Admin)
  console.log('Seeding HOD & Admin...');
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash('123', salt);

  const adminUser = await prisma.user.create({
    data: {
      id: 'EMP-ADMIN-001',
      name: 'Mock Admin',
      email: 'admin@kstu.edu.gh',
      passwordHash: hashedPassword,
      role: 'admin',
      profilePhoto: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=256&h=256&fit=crop',
      status: 'Active'
    }
  });
  await prisma.adminProfile.create({ data: { id: adminUser.id } });

  const hodUser = await prisma.user.create({
    data: {
      id: 'EMP-HOD-001',
      name: 'Mock HOD',
      email: 'hod@kstu.edu.gh',
      passwordHash: hashedPassword,
      role: 'hod',
      profilePhoto: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=256&h=256&fit=crop',
      status: 'Active'
    }
  });
  await prisma.hodProfile.create({
    data: { id: hodUser.id, departmentId: csDept.id }
  });

  // 6. Seed 32 Lecturers
  console.log('Seeding 32 lecturers...');
  const lecturers = [];
  const lecturerCoursesCount = {}; // Track workloads

  for (let i = 0; i < lecturerTemplates.length; i++) {
    const t = lecturerTemplates[i];
    const lecturerId = `EMP-LECT-${String(i + 1).padStart(3, '0')}`;
    const user = await prisma.user.create({
      data: {
        id: lecturerId,
        name: t.name,
        email: t.email || `lecturer${i + 1}@kstu.edu.gh`,
        passwordHash: hashedPassword,
        role: 'lecturer',
        profilePhoto: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&h=256&fit=crop`,
        status: 'Active'
      }
    });

    const profile = await prisma.lecturerProfile.create({
      data: {
        id: user.id,
        departmentId: csDept.id,
        rank: t.rank,
        specialization: t.specialization,
        experienceYears: 3 + (i % 15),
        officeLocation: `CS Block, Office ${10 + i}`,
        officeContact: `+233-244-1234${String(i).padStart(2, '0')}`,
        bio: `${t.name} is a dedicated member of the faculty with specialized knowledge in ${t.specialization}.`
      }
    });

    lecturers.push(profile);
    lecturerCoursesCount[profile.id] = 0;
  }

  // 7. Seed 150 Courses (Curricula)
  console.log('Seeding 150 courses & workload allocations...');
  const courseList = [];

  for (const progConfig of programmesConfig) {
    const progId = progMap[progConfig.name];
    const prefix = progConfig.prefix;
    const duration = progConfig.duration;

    for (let level = 1; level <= duration; level++) {
      const levelCode = `L-${level}00`;

      for (let semester = 1; semester <= 2; semester++) {
        const semesterName = semester === 1 ? '1st Semester' : '2nd Semester';
        const titles = courseNames[level]?.[semester] || [];

        for (let idx = 0; idx < 5; idx++) {
          const rawTitle = titles[idx] || `General Computer Studies ${idx + 1}`;
          const title = prefix === 'AI' ? rawTitle.replace('Computing', 'AI').replace('Programming', 'AI Algorithms') : rawTitle;
          const code = `${prefix}-${level}${semester}${idx + 1}`;

          // Create course record
          const dbCourse = await prisma.course.create({
            data: {
              code,
              title,
              departmentId: csDept.id,
              level: levelCode,
              semesterName,
              programmeName: progConfig.name,
              creditHours: 3
            }
          });

          courseList.push(dbCourse);

          // Smart course assignment to lecturers based on specialization
          let matchedLecturer = null;
          const searchTitle = title.toLowerCase();
          let targetSpec = 'Programming & Software Engineering';

          for (const [key, spec] of Object.entries(courseKeywords)) {
            if (searchTitle.includes(key)) {
              targetSpec = spec;
              break;
            }
          }

          // Find lecturer with matching specialization and teaching load < 5
          const matchingLecturers = lecturers.filter(l => l.specialization === targetSpec && lecturerCoursesCount[l.id] < 5);
          if (matchingLecturers.length > 0) {
            matchedLecturer = matchingLecturers[Math.floor(Math.random() * matchingLecturers.length)];
          } else {
            // Fallback: any lecturer with workload < 5
            const openLecturers = lecturers.filter(l => lecturerCoursesCount[l.id] < 5);
            if (openLecturers.length > 0) {
              matchedLecturer = openLecturers[Math.floor(Math.random() * openLecturers.length)];
            }
          }

          if (matchedLecturer) {
            await prisma.courseAssignment.create({
              data: {
                courseCode: code,
                lecturerProfileId: matchedLecturer.id
              }
            });
            lecturerCoursesCount[matchedLecturer.id]++;
          }
        }
      }
    }
  }

  console.log(`Seeded ${courseList.length} courses across 5 programmes.`);

  // 8. Seed 150 Students distributed by Level (10 per Level)
  console.log('Seeding 150 students & course reps...');
  const students = [];

  for (const progConfig of programmesConfig) {
    const progId = progMap[progConfig.name];
    const duration = progConfig.duration;

    for (let level = 1; level <= duration; level++) {
      const levelCode = `L-${level}00`;

      for (let sIdx = 1; sIdx <= 10; sIdx++) {
        const studentIndexNum = `${progConfig.prefix}-2026-${String(level).padStart(1, '0')}${String(sIdx).padStart(2, '0')}`;
        const isRep = sIdx === 10; // Promote 10th student as Course Representative

        const first = studentFirstNames[Math.floor(Math.random() * studentFirstNames.length)];
        const last = studentLastNames[Math.floor(Math.random() * studentLastNames.length)];
        const fullName = `${first} ${last}`;
        const email = `student_${studentIndexNum.toLowerCase()}@kstu.edu.gh`;

        const admissionYear = 2026 - (level - 1);
        const graduationYear = admissionYear + duration;

        const dbUser = await prisma.user.create({
          data: {
            id: studentIndexNum,
            name: fullName,
            email,
            passwordHash: hashedPassword,
            role: 'student',
            status: 'Active',
            profilePhoto: `https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=256&h=256&fit=crop`
          }
        });

        const profile = await prisma.studentProfile.create({
          data: {
            id: dbUser.id,
            isCourseRep: isRep,
            level: levelCode,
            programmeId: progId,
            departmentId: csDept.id,
            admissionYear,
            expectedGraduationYear: graduationYear
          }
        });

        students.push(profile);
      }
    }
  }

  // 9. Generate Historical Academic Records for L-200, L-300, L-400 continuing students
  console.log('Generating past academic history calculations...');

  // Grades helper mapping
  const grades = [
    { name: 'A', gpa: 4.0, minScore: 80, maxScore: 100 },
    { name: 'B+', gpa: 3.5, minScore: 75, maxScore: 79 },
    { name: 'B', gpa: 3.0, minScore: 70, maxScore: 74 },
    { name: 'C+', gpa: 2.5, minScore: 65, maxScore: 69 },
    { name: 'C', gpa: 2.0, minScore: 60, maxScore: 64 },
    { name: 'D', gpa: 1.0, minScore: 50, maxScore: 59 },
    { name: 'F', gpa: 0.0, minScore: 0, maxScore: 49 }
  ];

  const yearsMapping = {
    'L-200': { completed: [{ year: '2024/2025', level: 'L-100' }] },
    'L-300': { completed: [{ year: '2023/2024', level: 'L-100' }, { year: '2024/2025', level: 'L-200' }] },
    'L-400': { completed: [{ year: '2022/2023', level: 'L-100' }, { year: '2023/2024', level: 'L-200' }, { year: '2024/2025', level: 'L-300' }] }
  };

  for (const s of students) {
    const userObj = await prisma.user.findUnique({ where: { id: s.id } });
    const config = yearsMapping[s.level];
    if (!config) continue; // Skip L-100 students (new admission, no history)

    const progName = programmesConfig.find(p => p.prefix === s.id.split('-')[0]).name;

    for (const item of config.completed) {
      for (let semester = 1; semester <= 2; semester++) {
        const semesterName = semester === 1 ? '1st Semester' : '2nd Semester';
        const yearId = (await prisma.academicYear.findUnique({ where: { name: item.year } })).id;
        const semId = semesterMap[`${item.year}_${semester}`];

        // Fetch courses for this cohort
        const semesterCourses = courseList.filter(
          c => c.programmeName === progName && c.level === item.level && c.semesterName === semesterName
        );

        for (const course of semesterCourses) {
          // Register
          await prisma.courseRegistration.create({
            data: { studentProfileId: s.id, courseCode: course.code }
          });

          // Generate result details dynamically
          const gradeIdx = Math.floor(Math.random() * grades.length);
          const selectedGrade = grades[gradeIdx];
          const caScore = 15 + Math.floor(Math.random() * 21); // 15 to 35 CA
          const examScore = selectedGrade.minScore - caScore > 0 ? selectedGrade.minScore - caScore + Math.floor(Math.random() * 5) : Math.floor(Math.random() * 40);
          const totalScore = caScore + examScore;

          let gradeName = 'F';
          let gpaVal = 0.0;
          for (const g of grades) {
            if (totalScore >= g.minScore) {
              gradeName = g.name;
              gpaVal = g.gpa;
              break;
            }
          }

          await prisma.result.create({
            data: {
              studentProfileId: s.id,
              courseCode: course.code,
              academicYearId: yearId,
              semesterId: semId,
              caScore,
              examScore,
              totalScore,
              grade: gradeName,
              gpa: gpaVal
            }
          });

          // Seed attendance records matching history
          let attendanceSession = await prisma.attendanceSession.findUnique({
            where: { id: `${course.code}-${yearId}-${semId}-sess` }
          });
          if (!attendanceSession) {
            attendanceSession = await prisma.attendanceSession.create({
              data: {
                id: `${course.code}-${yearId}-${semId}-sess`,
                courseCode: course.code,
                lecturerProfileId: (await prisma.courseAssignment.findFirst({ where: { courseCode: course.code } })).lecturerProfileId,
                academicYearId: yearId,
                semesterId: semId,
                date: new Date(),
                startTime: '08:30',
                duration: 2,
                radius: 50,
                token: `tok-${course.code}-${yearId}-${semId}`,
                latitude: 6.6745,
                longitude: -1.5705
              }
            });
          }

          await prisma.attendanceRecord.create({
            data: {
              sessionId: attendanceSession.id,
              studentProfileId: s.id,
              status: Math.random() > 0.1 ? 'Present' : 'Absent'
            }
          });
        }
      }
    }
  }

  // 10. Seed dynamic global settings
  console.log('Seeding system settings activeSemester default configuration...');
  const fs = await import('fs');
  const path = await import('path');
  const fileURLToPath = (await import('url')).fileURLToPath;

  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const settingsFilePath = path.join(__dirname, 'config/system_settings.json');

  const defaultSettings = { activeSemester: '1st Semester' };
  fs.writeFileSync(settingsFilePath, JSON.stringify(defaultSettings, null, 2), 'utf8');

  // 11. Timetable scheduling matching L-100 course codes
  console.log('Seeding timetable slots...');
  const firstLecturer = lecturers[0];
  const firstCourse = courseList[0];
  await prisma.timetableSlot.create({
    data: {
      courseCode: firstCourse.code,
      lecturerProfileId: firstLecturer.id,
      dayOfWeek: 'Monday',
      startTime: '08:30',
      endTime: '10:30',
      room: 'ICT Room B',
      academicYearId: currentYearId,
      semesterId: currentSemesterId
    }
  });

  // 12. Seed Announcements & Events
  console.log('Seeding announcements...');
  await prisma.announcement.create({
    data: {
      title: 'Welcome to COMPSSA Hub',
      content: 'We are thrilled to launch the new COMPSSA Digital Platform for all CS students.',
      authorId: hodUser.id,
      targetAudience: 'all',
      isPinned: true
    }
  });

  await prisma.event.create({
    data: {
      title: 'COMPSSA Annual Coding Contest',
      description: 'Join the annual Hackathon and showcase your software engineering skills.',
      eventDate: new Date('2026-07-15'),
      eventTime: '09:00 AM',
      location: 'Kumasi Tech Univ Auditorium',
      category: 'Academic',
      createdById: adminUser.id
    }
  });

  console.log('Prisma Complete Simulator Seeding Successful!');
}

main()
  .catch((e) => {
    console.error('Error during Simulator Seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
