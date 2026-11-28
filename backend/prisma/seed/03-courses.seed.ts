import { PrismaClient } from '@prisma/client';

export async function seedCourses(prisma: PrismaClient, departmentId: string, instructorId: string) {
  const courseData = [
    { name: 'Introduction to Programming', code: 'CS101', description: 'Fundamentals of programming using Python' },
    { name: 'Data Structures & Algorithms', code: 'CS201', description: 'Core data structures and algorithmic thinking' },
    { name: 'Database Systems', code: 'CS301', description: 'Relational databases, SQL, and database design' },
    { name: 'Web Development', code: 'CS401', description: 'Full-stack web development with modern frameworks' },
  ];

  const courses = await Promise.all(
    courseData.map((course) =>
      prisma.course.upsert({
        where: { id: `seed-course-${course.code}` },
        update: {},
        create: {
          id: `seed-course-${course.code}`,
          ...course,
          departmentId,
          instructorId,
          isActive: true,
        },
      })
    )
  );

  return { courses };
}

