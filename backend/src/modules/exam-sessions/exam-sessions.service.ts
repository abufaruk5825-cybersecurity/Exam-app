import { prisma } from '../../config/database';
import { AppError } from '../../common/response';
import { logger } from '../../common/logger';
import { calcPercentage } from '../../common/helpers';
import { ANTI_CHEAT } from '../../common/constants';

export class ExamSessionsService {
  /** Student starts an exam → creates an ExamAttempt */
  async startAttempt(examinationId: string, studentId: string, ipAddress: string, userAgent: string) {
    const exam = await prisma.examination.findUnique({ where: { id: examinationId } });
    if (!exam) throw new AppError('Examination not found', 404);
    if (exam.status !== 'PUBLISHED' && exam.status !== 'ACTIVE')
      throw new AppError('Exam is not available', 400);

    // Enforce attempt limit
    const prevAttempts = await prisma.examAttempt.count({
      where: { examinationId, studentId, status: 'SUBMITTED' },
    });
    if (prevAttempts >= exam.maxAttempts)
      throw new AppError('Maximum attempts reached for this exam', 400);

    // Block if already in-progress
    const active = await prisma.examAttempt.findFirst({
      where: { examinationId, studentId, status: 'IN_PROGRESS' },
    });
    if (active) return active; // Resume existing session

    return prisma.examAttempt.create({
      data: { examinationId, studentId, ipAddress, userAgent, status: 'IN_PROGRESS' },
    });
  }

  /** Get active attempt with questions (strips correct answers) */
  async getAttempt(attemptId: string, studentId: string) {
    const attempt = await prisma.examAttempt.findUnique({
      where: { id: attemptId },
      include: {
        examination: {
          include: {
            questions: {
              include: {
                question: {
                  select: { id: true, type: true, text: true, options: true, marks: true },
                },
              },
              orderBy: { orderIndex: 'asc' },
            },
          },
        },
        answers: { select: { questionId: true, answer: true } },
      },
    });

    if (!attempt) throw new AppError('Attempt not found', 404);
    if (attempt.studentId !== studentId) throw new AppError('Forbidden', 403);
    if (attempt.status !== 'IN_PROGRESS') throw new AppError('This attempt is no longer active', 400);

    return attempt;
  }

  /** Save a single answer (upsert — called on each question answer) */
  async saveAnswer(attemptId: string, studentId: string, questionId: string, answer: string) {
    const attempt = await prisma.examAttempt.findUnique({ where: { id: attemptId } });
    if (!attempt) throw new AppError('Attempt not found', 404);
    if (attempt.studentId !== studentId) throw new AppError('Forbidden', 403);
    if (attempt.status !== 'IN_PROGRESS') throw new AppError('Attempt is not active', 400);

    return prisma.attemptAnswer.upsert({
      where:  { attemptId_questionId: { attemptId, questionId } },
      create: { attemptId, questionId, answer },
      update: { answer },
    });
  }

  /** Auto-grade MCQ/TRUE_FALSE and save result */
  async submitAttempt(attemptId: string, studentId: string) {
    const attempt = await prisma.examAttempt.findUnique({
      where: { id: attemptId },
      include: {
        examination: { include: { questions: { include: { question: true } } } },
        answers: true,
      },
    });
    if (!attempt) throw new AppError('Attempt not found', 404);
    if (attempt.studentId !== studentId) throw new AppError('Forbidden', 403);
    if (attempt.status !== 'IN_PROGRESS') throw new AppError('Already submitted', 400);

    // Grade auto-gradeable questions
    let obtainedMarks = 0;
    const answerUpdates = [];

    for (const eq of attempt.examination.questions) {
      const { question } = eq;
      const qMarks = eq.marks ?? question.marks;
      const studentAnswer = attempt.answers.find((a) => a.questionId === question.id);

      if (!studentAnswer?.answer) continue;

      if (question.type === 'MCQ' || question.type === 'TRUE_FALSE') {
        const isCorrect = studentAnswer.answer === question.correctAnswer;
        const marksAwarded = isCorrect ? qMarks : 0;
        obtainedMarks += marksAwarded;
        answerUpdates.push(
          prisma.attemptAnswer.update({
            where: { attemptId_questionId: { attemptId, questionId: question.id } },
            data: { isCorrect, marksAwarded },
          })
        );
      }
    }

    const totalMarks = attempt.examination.totalMarks;
    const percentage = calcPercentage(obtainedMarks, totalMarks);
    const isPassed   = obtainedMarks >= attempt.examination.passingMarks;

    // Calculate letter grade
    let grade: string;
    if (percentage >= 90)      grade = 'A';
    else if (percentage >= 80) grade = 'B';
    else if (percentage >= 70) grade = 'C';
    else if (percentage >= 60) grade = 'D';
    else                       grade = 'F';

    // Execute all updates in a transaction
    await prisma.$transaction([
      ...answerUpdates,
      prisma.examAttempt.update({
        where: { id: attemptId },
        data: { status: 'SUBMITTED', submittedAt: new Date() },
      }),
      prisma.result.create({
        data: { attemptId, studentId, examinationId: attempt.examinationId, totalMarks, obtainedMarks, percentage, isPassed, grade },
      }),
    ]);

    logger.info(`Exam submitted: attempt=${attemptId} student=${studentId} score=${obtainedMarks}/${totalMarks}`);
    return { obtainedMarks, totalMarks, percentage, isPassed };
  }

  /** Log anti-cheat event (tab switch, fullscreen exit, etc.) */
  async logAntiCheatEvent(attemptId: string, studentId: string, eventType: string) {
    const attempt = await prisma.examAttempt.findUnique({ where: { id: attemptId } });
    if (!attempt || attempt.studentId !== studentId) throw new AppError('Forbidden', 403);

    if (eventType === 'TAB_SWITCH') {
      const updated = await prisma.examAttempt.update({
        where: { id: attemptId },
        data: { tabSwitches: { increment: 1 } },
      });
      if (updated.tabSwitches >= ANTI_CHEAT.MAX_TAB_SWITCHES) {
        await this.submitAttempt(attemptId, studentId); // Auto-submit
        return { warning: 'Exam auto-submitted due to excessive tab switching' };
      }
      return { tabSwitches: updated.tabSwitches };
    }

    if (eventType === 'FULLSCREEN_EXIT') {
      const updated = await prisma.examAttempt.update({
        where: { id: attemptId },
        data: { fullscreenExits: { increment: 1 } },
      });
      return { fullscreenExits: updated.fullscreenExits };
    }

    return { logged: true };
  }
}

