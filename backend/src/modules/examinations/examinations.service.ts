import { prisma } from '../../config/database';
import { AppError } from '../../common/response';
import { getPagination, buildPaginationMeta } from '../../common/pagination';
import { shuffleArray } from '../../common/helpers';
import { CreateExamDto, UpdateExamDto, AddQuestionsDto, ExamQueryDto } from './examinations.dto';

export class ExaminationsService {
  async findAll(query: ExamQueryDto, createdById?: string) {
    const { skip, take, page, limit } = getPagination(query);
    const where = {
      ...(query.search   && { title: { contains: query.search, mode: 'insensitive' as const } }),
      ...(query.status   && { status: query.status }),
      ...(query.courseId && { courseId: query.courseId }),
      ...(createdById    && { createdById }),
    };

    const [exams, total] = await Promise.all([
      prisma.examination.findMany({
        where, skip, take,
        include: {
          course:    { select: { id: true, name: true, code: true } },
          createdBy: { select: { id: true, firstName: true, lastName: true } },
          _count:    { select: { questions: true, attempts: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.examination.count({ where }),
    ]);

    return { exams, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string, includeQuestions = false) {
    const exam = await prisma.examination.findUnique({
      where: { id },
      include: {
        course:    { select: { id: true, name: true } },
        createdBy: { select: { id: true, firstName: true, lastName: true } },
        ...(includeQuestions && {
          questions: {
            include: { question: { select: { id: true, type: true, text: true, options: true, marks: true, difficulty: true } } },
            orderBy: { orderIndex: 'asc' },
          },
        }),
      },
    });
    if (!exam) throw new AppError('Examination not found', 404);
    return exam;
  }

  async create(dto: CreateExamDto, createdById: string) {
    // Map showResults alias → showResultImmediately
    const { showResults, startTime, endTime, ...rest } = dto as any;
    const data: any = {
      ...rest,
      showResultImmediately: showResults ?? rest.showResultImmediately ?? false,
      createdById,
      status: 'DRAFT',
    };
    // Convert datetime strings to Date objects if provided
    if (startTime) data.startTime = new Date(startTime);
    if (endTime)   data.endTime   = new Date(endTime);
    return prisma.examination.create({ data });
  }

  async update(id: string, dto: UpdateExamDto, requesterId: string, isAdmin: boolean) {
    const exam = await this.findById(id);
    if (!isAdmin && exam.createdById !== requesterId)
      throw new AppError('You can only edit your own exams', 403);
    if (exam.status === 'COMPLETED' || exam.status === 'CANCELLED')
      throw new AppError('Cannot edit a completed or cancelled exam', 400);
    const { showResults, startTime, endTime, ...rest } = dto as any;
    const data: any = { ...rest };
    if (showResults !== undefined) data.showResultImmediately = showResults;
    if (startTime) data.startTime = new Date(startTime);
    if (endTime)   data.endTime   = new Date(endTime);
    return prisma.examination.update({ where: { id }, data });
  }

  async publish(id: string, requesterId: string) {
    const exam = await this.findById(id);
    if (exam.createdById !== requesterId) throw new AppError('Not authorized', 403);
    if (exam.status !== 'DRAFT') throw new AppError('Only DRAFT exams can be published', 400);

    const qCount = await prisma.examinationQuestion.count({ where: { examinationId: id } });
    if (qCount === 0) throw new AppError('Add at least one question before publishing', 400);

    return prisma.examination.update({ where: { id }, data: { status: 'PUBLISHED' } });
  }

  async addQuestions(id: string, dto: AddQuestionsDto) {
    await this.findById(id);
    const existing = await prisma.examinationQuestion.findMany({
      where: { examinationId: id }, select: { orderIndex: true },
    });
    let nextIndex = existing.length;

    // Normalize: accept questionIds[] OR questions[{questionId,marks}]
    const questionsArr = dto.questions
      ?? (dto.questionIds ?? []).map(qId => ({ questionId: qId, marks: undefined as number | undefined }));

    const data = questionsArr.map((q) => ({
      examinationId: id,
      questionId:    q.questionId,
      orderIndex:    nextIndex++,
      marks:         q.marks ?? undefined,
    }));

    await prisma.examinationQuestion.createMany({ data, skipDuplicates: true });
    return this.findById(id, true);
  }

  async remove(id: string) {
    const exam = await this.findById(id);
    if (exam.status === 'ACTIVE') throw new AppError('Cannot delete an active exam', 400);
    await prisma.examination.delete({ where: { id } });
  }

  // Returns questions without correct answers for student view
  async getForStudent(id: string, studentId: string) {
    const exam = await this.findById(id, true);
    if (exam.status !== 'PUBLISHED' && exam.status !== 'ACTIVE')
      throw new AppError('Exam is not available', 400);

    const attempts = await prisma.examAttempt.count({
      where: { examinationId: id, studentId, status: 'SUBMITTED' },
    });
    if (attempts >= exam.maxAttempts)
      throw new AppError('Maximum attempts reached', 400);

    // Strip correct answers for student
    const questions = (exam as never as { questions: { question: { id: string; type: string; text: string; options: unknown; marks: number } }[] }).questions
      .map((eq) => ({
        id: eq.question.id, type: eq.question.type,
        text: eq.question.text, options: eq.question.options,
        marks: eq.question.marks,
      }));

    return {
      ...exam,
      questions: exam.shuffleQuestions ? shuffleArray(questions) : questions,
    };
  }
}
