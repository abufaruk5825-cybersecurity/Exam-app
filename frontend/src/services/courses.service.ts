import api from './api';
import { ApiResponse, PaginationQuery } from '../types/api.types';

export interface Course {
  id: string;
  name: string;
  code: string;
  description?: string;
  departmentId?: string;
  instructorId: string;
  isActive: boolean;
  createdAt: string;
}

export const coursesService = {
  async getAll(params?: PaginationQuery & { search?: string }): Promise<ApiResponse<Course[]>> {
    const response = await api.get('/courses', { params });
    return response.data;
  },
  async getById(id: string): Promise<ApiResponse<Course>> {
    const response = await api.get(`/courses/${id}`);
    return response.data;
  },
  async create(data: Omit<Course, 'id' | 'createdAt'>): Promise<ApiResponse<Course>> {
    const response = await api.post('/courses', data);
    return response.data;
  },
  async update(id: string, data: Partial<Course>): Promise<ApiResponse<Course>> {
    const response = await api.patch(`/courses/${id}`, data);
    return response.data;
  },
  async delete(id: string): Promise<ApiResponse<void>> {
    const response = await api.delete(`/courses/${id}`);
    return response.data;
  },
};

