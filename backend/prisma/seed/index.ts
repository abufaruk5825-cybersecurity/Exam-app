import { PrismaClient } from '@prisma/client';
import { seedRolesAndAdmin } from './01-roles-and-admin.seed';
import { seedInstitution } from './02-institution.seed';
import { seedCourses } from './03-courses.seed';
import { seedQuestions } from './04-question-bank.seed';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...\n');

  const { superAdmin } = await seedRolesAndAdmin(prisma);
  console.log('✅ Super Admin seeded');

  const { institution, admin, instructor, student, department } = await seedInstitution(prisma);
  console.log('✅ Institution, departments & users seeded');

  const { courses } = await seedCourses(prisma, department.id, instructor.id);
  console.log('✅ Courses seeded');

  await seedQuestions(prisma, courses[0].id, instructor.id);
  console.log('✅ Question bank seeded');

  console.log('\n🎉 Database seeded successfully!');
  console.log('\n🔑 Test Credentials:');
  console.log(`   Super Admin: superadmin@oems.com / SuperAdmin@123`);
  console.log(`   Admin:       admin@oems.com / Admin@123`);
  console.log(`   Instructor:  instructor@oems.com / Instructor@123`);
  console.log(`   Student:     student@oems.com / Student@123`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

