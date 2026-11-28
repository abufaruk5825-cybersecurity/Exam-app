import { z } from 'zod';

export const createExamSchema = z.object({
  title:                 z.string().min(3).max(200),
  description:           z.string().max(1000).optional(),
  instructions:          z.string().max(2000).optional(),
  courseId:              z.string(),
  durationMinutes:       z.number().int().min(1).max(480).default(60),
  totalMarks:            z.number().positive().default(100),
  passingMarks:          z.number().positive().default(50),
  maxAttempts:           z.number().int().min(1).max(10).default(1),
  startTime:             z.string().optional().nullable(),
  endTime:               z.string().optional().nullable(),
  shuffleQuestions:      z.boolean().default(false),
  shuffleOptions:        z.boolean().default(false),
  showResultImmediately: z.boolean().default(false),
  showResults:           z.boolean().optional(),   // alias — handled in controller
  requireFullscreen:     z.boolean().default(false),
  allowTabSwitch:        z.boolean().default(true),
});

export const updateExamSchema = createExamSchema.partial();

// Accept BOTH formats: {questionIds:[]} OR {questions:[{questionId,marks}]}
export const addQuestionsSchema = z.object({
  questionIds: z.array(z.string()).optional(),
  questions: z.array(z.object({
    questionId: z.string(),
    marks:      z.number().positive().optional(),
  })).optional(),
}).refine(d =>
  (d.questionIds && d.questionIds.length > 0) ||
  (d.questions   && d.questions.length   > 0),
  { message: 'Provide at least one question via questionIds or questions array' }
);

export const examQuerySchema = z.object({
  page:     z.coerce.number().min(1).default(1),
  limit:    z.coerce.number().min(1).max(100).default(50),
  search:   z.string().optional(),
  status:   z.enum(['DRAFT','PUBLISHED','ACTIVE','COMPLETED','CANCELLED']).optional(),
  courseId: z.string().optional(),
});

export type CreateExamDto    = z.infer<typeof createExamSchema>;
export type UpdateExamDto    = z.infer<typeof updateExamSchema>;
export type AddQuestionsDto  = z.infer<typeof addQuestionsSchema>;
export type ExamQueryDto     = z.infer<typeof examQuerySchema>;
