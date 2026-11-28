import { prisma } from '../../config/database';
import { AppError } from '../../common/response';
import { getPagination, buildPaginationMeta } from '../../common/pagination';
import { CreateQuestionDto, UpdateQuestionDto, QuestionQueryDto } from './questions.dto';

export class QuestionsService {
  async findAll(query: QuestionQueryDto, createdById?: string) {
    const { skip, take, page, limit } = getPagination(query);
    const where = {
      isActive: true,
      ...(query.search     && { text: { contains: query.search, mode: 'insensitive' as const } }),
      ...(query.courseId   && { courseId: query.courseId }),
      ...(query.type       && { type: query.type }),
      ...(query.difficulty && { difficulty: query.difficulty }),
      ...(createdById      && { createdById }),
    };

    const [questions, total] = await Promise.all([
      prisma.question.findMany({
        where, skip, take,
        select: {
          id: true, type: true, text: true, options: true, correctAnswer: true,
          marks: true, difficulty: true, tags: true, courseId: true,
          course: { select: { id: true, name: true, code: true } },
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.question.count({ where }),
    ]);

    return { questions, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const q = await prisma.question.findUnique({
      where: { id },
      include: { course: { select: { id: true, name: true } } },
    });
    if (!q) throw new AppError('Question not found', 404);
    return q;
  }

  async create(dto: CreateQuestionDto, createdById: string) {
    // If courseId not provided, use first available course
    let courseId = dto.courseId;
    if (!courseId) {
      const firstCourse = await prisma.course.findFirst({ where: { isActive: true } });
      courseId = firstCourse?.id;
    }
    if (!courseId) throw new AppError('No course found — create a course first', 400);

    // Normalize options to plain strings if they come as {id,text} objects
    let options = dto.options;
    if (options && options.length > 0) {
      options = options.map((o: any) =>
        typeof o === 'string' ? o : (o?.text ?? String(o))
      );
    }

    return prisma.question.create({
      data: { ...dto, courseId, options: options ?? undefined, createdById },
    });
  }

  async update(id: string, dto: UpdateQuestionDto) {
    await this.findById(id);
    // Normalize options
    let options = dto.options;
    if (options && options.length > 0) {
      options = options.map((o: any) =>
        typeof o === 'string' ? o : (o?.text ?? String(o))
      );
    }
    return prisma.question.update({ where: { id }, data: { ...dto, ...(options && { options }) } });
  }

  async remove(id: string) {
    await this.findById(id);
    await prisma.question.update({ where: { id }, data: { isActive: false } });
  }
}
