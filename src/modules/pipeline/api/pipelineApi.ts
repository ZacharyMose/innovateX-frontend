import apiClient from '../../../shared/lib/apiClient';
import type { Innovation, TeamMember } from '../../../shared/types/domain';

export const pipelineApi = {
  getAll: (school?: string) => apiClient.get<Innovation[]>('/innovations', { params: { school } }),
  getMarketplace: (params: any) => apiClient.get<any[]>('/innovations/marketplace', { params }),
  getSaved: () => apiClient.get<Innovation[]>('/innovations/saved'),
  getRecommendations: () => apiClient.get<any[]>('/innovations/recommendations'),
  save: (id: string) => apiClient.post(`/innovations/${id}/save`),
  unsave: (id: string) => apiClient.delete(`/innovations/${id}/save`),
  expressInterest: (id: string) => apiClient.post(`/innovations/${id}/interest`),
  requestFinancials: (id: string) => apiClient.post(`/innovations/${id}/request-financials`),
  getFinancials: (id: string) => apiClient.get<any[]>(`/innovations/${id}/financials`),
  create: (data: Partial<Innovation>) => apiClient.post<Innovation>('/innovations', data),
  addMembers: (id: string, members: TeamMember[]) => apiClient.post(`/innovations/${id}/members`, members),
  updateTrl: (id: string) => apiClient.patch(`/innovations/${id}/advance`, {}),
  updatePrototypeStatus: (id: string, status: string) => apiClient.patch(`/innovations/${id}/prototype-status`, status, {
    headers: { 'Content-Type': 'text/plain' }
  }),
};
