import apiClient from '../../../shared/lib/apiClient';
import type { User } from '../../../shared/types/domain';

export const authApi = {
  register: (data: any) => apiClient.post('/auth/register', data),
  login: (data: any) => apiClient.post<{ token: string }>('/auth/login', data),
  getMe: () => apiClient.get<User>('/auth/me'),
  verifyOtp: (email: string, code: string) => apiClient.post('/auth/verify-otp', { email, code }),
  approveUser: (userId: string, role: string) => apiClient.post(`/auth/users/${userId}/approve`, { role }),
  getAllUsers: () => apiClient.get<User[]>('/auth/users'),
};
