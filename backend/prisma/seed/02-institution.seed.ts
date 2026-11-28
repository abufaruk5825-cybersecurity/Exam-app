import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

export async function seedInstitution(prisma: PrismaClient) {
  const institution = await prisma.institution.upsert({
    where: { code: 'UNI-001' },
    update: {},
    create: {
      name: 'Demo University',
      code: 'UNI-001',
      address: '123 University Ave, City',
      website: 'https://demo-university.edu',
      isActive: true,
    },
  });

  const department = await prisma.department.upsert({
    where: { code_institutionId: { code: 'CS-001', institutionId: institution.id } },
    update: {},
    create: {
      name: 'Computer Science',
      code: 'CS-001',
      institutionId: institution.id,
    },
  });

  const adminPassword = await bcrypt.hash('Admin@123', 12);
  const instructorPassword = await bcrypt.hash('Instructor@123', 12);
  const studentPassword = await bcrypt.hash('Student@123', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@oems.com' },
    update: {},
    create: {
      firstName: 'John',
      lastName: 'Admin',
      email: 'admin@oems.com',
      password: adminPassword,
      role: 'ADMIN',
      institutionId: institution.id,
      isActive: true,
      isEmailVerified: true,
    },
  });

  const instructor = await prisma.user.upsert({
    where: { email: 'instructor@oems.com' },
    update: {},
    create: {
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'instructor@oems.com',
      password: instructorPassword,
      role: 'INSTRUCTOR',
      institutionId: institution.id,
      isActive: true,
      isEmailVerified: true,
    },
  });

  const student = await prisma.user.upsert({
    where: { email: 'student@oems.com' },
    update: {},
    create: {
      firstName: 'Alice',
      lastName: 'Johnson',
      email: 'student@oems.com',
      password: studentPassword,
      role: 'STUDENT',
      institutionId: institution.id,
      isActive: true,
      isEmailVerified: true,
    },
  });

  return { institution, department, admin, instructor, student };
}

