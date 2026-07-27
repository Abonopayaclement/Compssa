import bcrypt from 'bcryptjs';
import { prisma } from './config/prisma.js';

async function main() {
  console.log('Starting Clean and Seed Students script...');

  // 1. Ensure Computer Science Department exists
  let dept = await prisma.department.findUnique({
    where: { name: 'Computer Science' }
  });
  if (!dept) {
    dept = await prisma.department.create({
      data: { name: 'Computer Science' }
    });
  }
  const deptId = dept.id;
  console.log(`Verified Department: Computer Science (ID: ${deptId})`);

  // 2. Setup the 5 specific department programmes
  const programmesToEnsure = [
    'B.Tech Computer Science',
    'HND Computer Science',
    'Diploma in Hardware & Networking',
    'Diploma in Information Technology',
    'Artificial Intelligence'
  ];

  const progMap = {};
  for (const name of programmesToEnsure) {
    let prog = await prisma.programme.findUnique({ where: { name } });
    if (!prog) {
      prog = await prisma.programme.create({
        data: {
          name,
          departmentId: deptId
        }
      });
    }
    progMap[name] = prog.id;
    console.log(`Verified Programme: ${name} (ID: ${prog.id})`);
  }

  // 3. Delete all students EXCEPT the user's account: '00524354003443'
  const userAccountIndex = '00524354003443';
  console.log(`Deleting manually created student accounts (except ${userAccountIndex})...`);
  
  // Find all student user IDs to delete
  const studentUsers = await prisma.user.findMany({
    where: {
      role: 'student',
      NOT: { id: userAccountIndex }
    },
    select: { id: true }
  });

  const idsToDelete = studentUsers.map(u => u.id);
  
  if (idsToDelete.length > 0) {
    // Delete in cascade order (cascade is on, but doing it explicitly for safety)
    await prisma.studentProfile.deleteMany({
      where: { id: { in: idsToDelete } }
    });
    await prisma.user.deleteMany({
      where: { id: { in: idsToDelete } }
    });
    console.log(`Deleted ${idsToDelete.length} old student accounts.`);
  } else {
    console.log('No other student accounts to delete.');
  }

  // 4. Ensure my own student account '00524354003443' exists
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash('Password123', salt);

  let ownUser = await prisma.user.findUnique({
    where: { id: userAccountIndex }
  });

  if (!ownUser) {
    ownUser = await prisma.user.create({
      data: {
        id: userAccountIndex,
        name: 'User Student',
        email: 'user.student@kstu.edu.gh',
        passwordHash: hashedPassword,
        role: 'student',
        status: 'Active'
      }
    });

    await prisma.studentProfile.create({
      data: {
        id: userAccountIndex,
        isCourseRep: false,
        level: 'L-100',
        programmeId: progMap['B.Tech Computer Science'],
        departmentId: deptId
      }
    });
    console.log(`Created own student account ${userAccountIndex}.`);
  } else {
    console.log(`Own student account ${userAccountIndex} already exists.`);
  }

  // 5. Seed the 9 realistic student accounts
  const newStudents = [
    { id: '00524354003444', name: 'Kwabena Mensah', email: 'k.mensah@kstu.edu.gh', programme: 'B.Tech Computer Science' },
    { id: '00524354003445', name: 'Ama Serwaa', email: 'a.serwaa@kstu.edu.gh', programme: 'HND Computer Science' },
    { id: '00524354003446', name: 'Kofi Boakye', email: 'k.boakye@kstu.edu.gh', programme: 'Diploma in Hardware & Networking' },
    { id: '00524354003447', name: 'Abena Osei', email: 'a.osei@kstu.edu.gh', programme: 'Diploma in Information Technology' },
    { id: '00524354003448', name: 'Yaw Asante', email: 'y.asante@kstu.edu.gh', programme: 'Artificial Intelligence' },
    { id: '00524354003449', name: 'Esi Boateng', email: 'e.boateng@kstu.edu.gh', programme: 'B.Tech Computer Science' },
    { id: '00524354003450', name: 'Kwaku Duah', email: 'k.duah@kstu.edu.gh', programme: 'HND Computer Science' },
    { id: '00524354003451', name: 'Yaa Achiaa', email: 'y.achiaa@kstu.edu.gh', programme: 'Diploma in Hardware & Networking' },
    { id: '00524354003452', name: 'Kwame Appiah', email: 'k.appiah@kstu.edu.gh', programme: 'Artificial Intelligence' },
  ];

  for (const s of newStudents) {
    const existing = await prisma.user.findUnique({ where: { id: s.id } });
    if (!existing) {
      await prisma.user.create({
        data: {
          id: s.id,
          name: s.name,
          email: s.email,
          passwordHash: hashedPassword,
          role: 'student',
          status: 'Active'
        }
      });

      await prisma.studentProfile.create({
        data: {
          id: s.id,
          isCourseRep: false,
          level: 'L-100',
          programmeId: progMap[s.programme],
          departmentId: deptId
        }
      });
      console.log(`Seeded student: ${s.name} (${s.id})`);
    } else {
      console.log(`Student ${s.name} (${s.id}) already exists.`);
    }
  }

  console.log('Clean and seed student accounts completed successfully.');
}

main()
  .catch(e => {
    console.error('Error in seed script:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
