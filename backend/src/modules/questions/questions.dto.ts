import { z } from 'zod';

export const createQuestionSchema = z.object({
  type:          z.enum(['MCQ', 'TRUE_FALSE', 'SHORT_ANSWER', 'ESSAY']),
  text:          z.string().min(2),
  options:       z.array(z.any()).optional(),
  correctAnswer: z.string().optional(),
  explanation:   z.string().optional(),
  marks:         z.number().positive().default(1),
  difficulty:    z.enum(['EASY', 'MEDIUM', 'HARD']).default('MEDIUM'),
  tags:          z.array(z.string()).default([]),
  courseId:      z.string().optional(),
});

export const updateQuestionSchema = createQuestionSchema.partial();

export const questionQuerySchema = z.object({
  page:       z.coerce.number().min(1).default(1),
  limit:      z.coerce.number().min(1).max(100).default(50),
  search:     z.string().optional(),
  courseId:   z.string().optional(),
  type:       z.enum(['MCQ', 'TRUE_FALSE', 'SHORT_ANSWER', 'ESSAY']).optional(),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']).optional(),
});

export type CreateQuestionDto = z.infer<typeof createQuestionSchema>;
export type UpdateQuestionDto = z.infer<typeof updateQuestionSchema>;
export type QuestionQueryDto  = z.infer<typeof questionQuerySchema>;
