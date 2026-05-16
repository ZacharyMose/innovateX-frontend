import apiClient from '../../../shared/lib/apiClient';
import type { IPDisclosure } from '../../../shared/types/domain';

export const ipApi = {
  getByInnovation: (innovationId: string) => 
    apiClient.get<IPDisclosure[]>(`/ip/innovation/${innovationId}`),
  create: (data: Partial<IPDisclosure>) => 
    apiClient.post<IPDisclosure>('/ip', data),
  updateStatus: (id: string, status: string) => 
    apiClient.patch(`/ip/${id}/status`, { status }),
};
