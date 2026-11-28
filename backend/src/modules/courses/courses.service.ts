import { prisma } from '../../config/database';
import { AppError } from '../../common/response';
import { getPagination, buildPaginationMeta } from '../../common/pagination';
import { CreateCourseDto, UpdateCourseDto, CourseQueryDto } from './courses.dto';

export class CoursesService {
  async findAll(query: CourseQueryDto, instructorId?: string) {
    const { skip, take, page, limit } = getPagination(query);
    const where = {
      ...(query.search && {
        OR: [
          { name: { contains: query.search, mode: 'insensitive' as const } },
          { code: { contains: query.search, mode: 'insensitive' as const } },
        ],
      }),
      ...(query.departmentId && { departmentId: query.departmentId }),
      ...(query.isActive !== undefined && { isActive: query.isActive }),
      ...(instructorId && { instructorId }),
    };

    const [courses, total] = await Promise.all([
      prisma.course.findMany({
        where, skip, take,
        include: {
          instructor:  { select: { id: true, firstName: true, lastName: true } },
          department:  { select: { id: true, name: true } },
          _count: { select: { questions: true, examinations: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.course.count({ where }),
    ]);

    return { courses, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const course = await prisma.course.findUnique({
      where: { id },
      include: {
        instructor: { select: { id: true, firstName: true, lastName: true, email: true } },
        department: { select: { id: true, name: true } },
        _count: { select: { questions: true, examinations: true } },
      },
    });
    if (!course) throw new AppError('Course not found', 404);
    return course;
  }

  async create(dto: CreateCourseDto, requesterId: string) {
    const { instructorId: dtoInstructorId, ...rest } = dto;
    const instructorId = dtoInstructorId || requesterId;
    // Strip any extra fields not in Prisma schema (e.g. credits)
    const { name, code, description, departmentId } = rest as any;
    const data: any = { name, code, instructorId };
    if (description) data.description = description;
    if (departmentId) data.departmentId = departmentId;
    return prisma.course.create({
      data,
      include: { instructor: { select: { id: true, firstName: true, lastName: true } } },
    });
  }

  async update(id: string, dto: UpdateCourseDto, requesterId: string, isAdmin: boolean) {
    const course = await this.findById(id);
    if (!isAdmin && course.instructorId !== requesterId) {
      throw new AppError('You can only update your own courses', 403);
    }
    return prisma.course.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findById(id);
    await prisma.course.delete({ where: { id } });
  }
}

