import api from './api';
import { LoginDto, RegisterDto, User } from '../types/auth.types';
import { ApiResponse } from '../types/api.types';

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export const authService = {
  async register(data: RegisterDto): Promise<ApiResponse<AuthResponse>> {
    const response = await api.post('/auth/register', data);
    return response.data;
  },

  async login(data: LoginDto): Promise<ApiResponse<AuthResponse>> {
    const response = await api.post('/auth/login', data);
    if (response.data.data) {
      localStorage.setItem('accessToken', response.data.data.accessToken);
      localStorage.setItem('refreshToken', response.data.data.refreshToken);
    }
    return response.data;
  },

  async logout(): Promise<void> {
    const refreshToken = localStorage.getItem('refreshToken');
    // Always clear tokens regardless of server response
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    // Fire-and-forget server logout (don't block or fail on network error)
    try {
      await api.post('/auth/logout', { refreshToken });
    } catch {
      // Ignore — tokens already cleared, user is logged out client-side
    }
  },

  async getMe(): Promise<ApiResponse<User>> {
    const response = await api.get('/auth/me');
    return response.data;
  },

  async forgotPassword(email: string): Promise<ApiResponse<void>> {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  },

  async resetPassword(token: string, password: string): Promise<ApiResponse<void>> {
    const response = await api.post('/auth/reset-password', { token, password });
    return response.data;
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<ApiResponse<void>> {
    const response = await api.patch('/auth/change-password', { currentPassword, newPassword });
    return response.data;
  },
};

