import api from './api';
import { ApiResponse, PaginationQuery } from '../types/api.types';
import { Examination, ExamAttempt, AttemptAnswer } from '../types/exam.types';

export const examinationsService = {
  async getAll(params?: PaginationQuery & { status?: string; courseId?: string }): Promise<ApiResponse<Examination[]>> {
    const response = await api.get('/examinations', { params });
    return response.data;
  },
  async getById(id: string): Promise<ApiResponse<Examination>> {
    const response = await api.get(`/examinations/${id}`);
    return response.data;
  },
  async create(data: Partial<Examination>): Promise<ApiResponse<Examination>> {
    const response = await api.post('/examinations', data);
    return response.data;
  },
  async update(id: string, data: Partial<Examination>): Promise<ApiResponse<Examination>> {
    const response = await api.patch(`/examinations/${id}`, data);
    return response.data;
  },
  async publish(id: string): Promise<ApiResponse<Examination>> {
    const response = await api.post(`/examinations/${id}/publish`);
    return response.data;
  },
  async delete(id: string): Promise<ApiResponse<void>> {
    const response = await api.delete(`/examinations/${id}`);
    return response.data;
  },
  async addQuestions(id: string, questionIds: string[]): Promise<ApiResponse<void>> {
    const response = await api.post(`/examinations/${id}/questions`, {
      questions: questionIds.map(qId => ({ questionId: qId }))
    });
    return response.data;
  },
};

export const examSessionsService = {
  async startAttempt(examinationId: string): Promise<ApiResponse<ExamAttempt>> {
    const response = await api.post(`/exam-sessions/start/${examinationId}`);
    return response.data;
  },
  async getAttempt(attemptId: string): Promise<ApiResponse<ExamAttempt>> {
    const response = await api.get(`/exam-sessions/${attemptId}`);
    return response.data;
  },
  async saveAnswer(attemptId: string, answer: Partial<AttemptAnswer>): Promise<ApiResponse<void>> {
    const response = await api.post(`/exam-sessions/${attemptId}/answer`, answer);
    return response.data;
  },
  async submit(attemptId: string): Promise<ApiResponse<void>> {
    const response = await api.post(`/exam-sessions/${attemptId}/submit`);
    return response.data;
  },
  async logAntiCheat(attemptId: string, event: { type: string; metadata?: Record<string, unknown> }): Promise<void> {
    await api.post(`/exam-sessions/${attemptId}/anti-cheat`, event);
  },
};

