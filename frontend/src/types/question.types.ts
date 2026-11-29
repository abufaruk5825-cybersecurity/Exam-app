// ─── Question Types ───────────────────────────────────────────────────────────

export type QuestionType = 'MCQ' | 'TRUE_FALSE' | 'SHORT_ANSWER' | 'ESSAY';
export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

export interface QuestionOption {
  id: string;
  text: string;
}

export interface Question {
  id: string;
  type: QuestionType;
  text: string;
  options?: QuestionOption[];
  correctAnswer?: string;
  explanation?: string;
  marks: number;
  difficulty: Difficulty;
  tags: string[];
  courseId: string;
  course?: { id: string; name: string; code: string };
  createdById: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type CreateQuestionDto = {
  type: QuestionType;
  text: string;
  options?: QuestionOption[];
  correctAnswer?: string;
  explanation?: string;
  marks: number;
  difficulty: Difficulty;
  tags?: string[];
  courseId: string;
};

