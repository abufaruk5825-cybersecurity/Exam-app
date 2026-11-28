import { prisma } from '../../config/database';
import { AppError } from '../../common/response';
import { getPagination, buildPaginationMeta } from '../../common/pagination';

export class GradingService {
  /** All submitted attempts that have ESSAY/SHORT_ANSWER questions needing manual grading */
  async getPendingAttempts(instructorId: string, query: { page?: number; limit?: number }) {
    const { skip, take, page, limit } = getPagination(query);

    // Find attempts with un-graded essay answers for exams this instructor created
    const [attempts, total] = await Promise.all([
      prisma.examAttempt.findMany({
        where: {
          status: 'SUBMITTED',
          examination: { createdById: instructorId },
          answers: {
            some: {
              isCorrect:    null,
              marksAwarded: null,
              question: { type: { in: ['ESSAY', 'SHORT_ANSWER'] } },
            },
          },
        },
        include: {
          student:     { select: { id: true, firstName: true, lastName: true, email: true } },
          examination: { select: { id: true, title: true } },
          _count: { select: { answers: true } },
        },
        skip, take,
        orderBy: { submittedAt: 'asc' },
      }),
      prisma.examAttempt.count({
        where: {
          status: 'SUBMITTED',
          examination: { createdById: instructorId },
          answers: { some: { isCorrect: null, question: { type: { in: ['ESSAY', 'SHORT_ANSWER'] } } } },
        },
      }),
    ]);

    return { attempts, meta: buildPaginationMeta(total, page ?? 1, limit ?? 10) };
  }

  /** Get all answers for an attempt for grading view */
  async getAttemptForGrading(attemptId: string) {
    const attempt = await prisma.examAttempt.findUnique({
      where: { id: attemptId },
      include: {
        student:     { select: { id: true, firstName: true, lastName: true } },
        examination: { select: { id: true, title: true, totalMarks: true, passingMarks: true } },
        answers: {
          include: {
            question: { select: { id: true, type: true, text: true, correctAnswer: true, marks: true, explanation: true } },
          },
        },
      },
    });
    if (!attempt) throw new AppError('Attempt not found', 404);
    return attempt;
  }

  /** Instructor submits manual grades for essay/short answer questions */
  async submitGrades(
    attemptId: string,
    grades: { answerId: string; marks: number; note?: string }[],
    gradedById: string
  ) {
    // Update each manually graded answer
    await prisma.$transaction(
      grades.map((g) =>
        prisma.attemptAnswer.update({
          where: { id: g.answerId },
          data: { marksAwarded: g.marks, reviewNote: g.note, isCorrect: g.marks > 0 },
        })
      )
    );

    // Recalculate total and update result
    const attempt = await prisma.examAttempt.findUnique({
      where: { id: attemptId },
      include: { answers: true, examination: true },
    });
    if (!attempt) throw new AppError('Attempt not found', 404);

    const obtainedMarks = attempt.answers.reduce((sum, a) => sum + (a.marksAwarded ?? 0), 0);
    const percentage    = (obtainedMarks / attempt.examination.totalMarks) * 100;
    const isPassed      = obtainedMarks >= attempt.examination.passingMarks;

    let grade: string;
    if (percentage >= 90)      grade = 'A+';
    else if (percentage >= 80) grade = 'A';
    else if (percentage >= 70) grade = 'B';
    else if (percentage >= 60) grade = 'C';
    else if (percentage >= 50) grade = 'D';
    else                       grade = 'F';

    await prisma.result.upsert({
      where:  { attemptId },
      update: { obtainedMarks, percentage, isPassed, grade, gradedById, gradedAt: new Date() },
      create: {
        attemptId, studentId: attempt.studentId,
        examinationId: attempt.examinationId,
        totalMarks: attempt.examination.totalMarks,
        obtainedMarks, percentage, isPassed, grade, gradedById,
      },
    });

    return { obtainedMarks, percentage, isPassed, grade };
  }
}

