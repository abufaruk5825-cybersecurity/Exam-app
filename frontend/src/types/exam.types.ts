// ─── Exam Types ───────────────────────────────────────────────────────────────

export type ExamStatus = 'DRAFT' | 'PUBLISHED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
export type AttemptStatus = 'IN_PROGRESS' | 'SUBMITTED' | 'TIMED_OUT' | 'ABANDONED';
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
  marks: number;
  difficulty: Difficulty;
  tags: string[];
  courseId: string;
}

export interface Examination {
  id: string;
  title: string;
  description?: string;
  instructions?: string;
  courseId: string;
  durationMinutes: number;
  totalMarks: number;
  passingMarks: number;
  maxAttempts: number;
  shuffleQuestions: boolean;
  showResultImmediately: boolean;
  requireFullscreen: boolean;
  status: ExamStatus;
  startTime?: string;
  endTime?: string;
  createdAt: string;
  questions?: ExaminationQuestion[];
}

export interface ExaminationQuestion {
  id: string;
  questionId: string;
  orderIndex: number;
  marks?: number;
  question: Question;
}

export interface ExamAttempt {
  id: string;
  examinationId: string;
  studentId: string;
  startedAt: string;
  submittedAt?: string;
  status: AttemptStatus;
  tabSwitches: number;
  fullscreenExits: number;
  answers?: AttemptAnswer[];
}

export interface AttemptAnswer {
  id: string;
  questionId: string;
  answer?: string;
  isCorrect?: boolean;
  marksAwarded?: number;
}

export interface ExamResult {
  id: string;
  attemptId: string;
  studentId: string;
  examinationId: string;
  totalMarks: number;
  obtainedMarks: number;
  percentage: number;
  isPassed: boolean;
  grade?: string;
  gradedAt: string;
}

