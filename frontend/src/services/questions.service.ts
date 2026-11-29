import api from './api';
import { ApiResponse, PaginationQuery } from '../types/api.types';
import { Question } from '../types/question.types';

export const questionsService = {
  async getAll(params?: PaginationQuery & { courseId?: string; type?: string; difficulty?: string; search?: string }): Promise<ApiResponse<Question[]>> {
    const response = await api.get('/questions', { params });
    return response.data;
  },
  async getById(id: string): Promise<ApiResponse<Question>> {
    const response = await api.get(`/questions/${id}`);
    return response.data;
  },
  async create(data: Partial<Question>): Promise<ApiResponse<Question>> {
    const response = await api.post('/questions', data);
    return response.data;
  },
  async update(id: string, data: Partial<Question>): Promise<ApiResponse<Question>> {
    const response = await api.patch(`/questions/${id}`, data);
    return response.data;
  },
  async delete(id: string): Promise<ApiResponse<void>> {
    const response = await api.delete(`/questions/${id}`);
    return response.data;
  },
  async bulkImport(questions: Partial<Question>[]): Promise<ApiResponse<{ created: number }>> {
    const response = await api.post('/questions/bulk-import', { questions });
    return response.data;
  },
};

