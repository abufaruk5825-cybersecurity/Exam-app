import { prisma } from '../../config/database';
import { AppError } from '../../common/response';
import { getPagination, buildPaginationMeta } from '../../common/pagination';

export class ResultsService {
  async getAllResults(query: { page?: number; limit?: number; search?: string }) {
    const { skip, take, page, limit } = getPagination(query);
    // Result → attempt → student + examination
    const [results, total] = await Promise.all([
      prisma.result.findMany({
        skip, take,
        include: {
          attempt: {
            include: {
              student:     { select: { id: true, firstName: true, lastName: true, email: true } },
              examination: { select: { id: true, title: true, passingMarks: true, course: { select: { name: true } } } },
            },
          },
        },
        orderBy: { gradedAt: 'desc' },
      }),
      prisma.result.count(),
    ]);
    return { results, meta: buildPaginationMeta(total, page ?? 1, limit ?? 20) };
  }

  async getMyResults(studentId: string, query: { page?: number; limit?: number }) {
    const { skip, take, page, limit } = getPagination(query);
    const [results, total] = await Promise.all([
      prisma.result.findMany({
        where: { studentId },
        include: {
          attempt: {
            include: {
              examination: {
                select: { id: true, title: true, passingMarks: true, course: { select: { name: true } } },
              },
            },
          },
        },
        skip, take,
        orderBy: { gradedAt: 'desc' },
      }),
      prisma.result.count({ where: { studentId } }),
    ]);
    return { results, meta: buildPaginationMeta(total, page ?? 1, limit ?? 10) };
  }

  async getById(resultId: string, requesterId: string, isInstructor: boolean) {
    const result = await prisma.result.findUnique({
      where: { id: resultId },
      include: {
        attempt: {
          include: {
            examination: { select: { id: true, title: true, totalMarks: true, passingMarks: true } },
            answers: {
              include: {
                question: { select: { id: true, type: true, text: true, correctAnswer: true, explanation: true, marks: true } },
              },
            },
          },
        },
      },
    });
    if (!result) throw new AppError('Result not found', 404);
    if (!isInstructor && result.studentId !== requesterId)
      throw new AppError('Forbidden', 403);
    return result;
  }

  async getByExam(examinationId: string, query: { page?: number; limit?: number }) {
    const { skip, take, page, limit } = getPagination(query);
    const [results, total] = await Promise.all([
      prisma.result.findMany({
        where: { examinationId },
        include: {
          attempt: {
            include: {
              student: { select: { id: true, firstName: true, lastName: true, email: true } },
            },
          },
        },
        skip, take,
        orderBy: { percentage: 'desc' },
      }),
      prisma.result.count({ where: { examinationId } }),
    ]);
    return { results, meta: buildPaginationMeta(total, page ?? 1, limit ?? 10) };
  }
}
