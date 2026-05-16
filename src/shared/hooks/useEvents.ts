import { useQuery } from '@tanstack/react-query';
import apiClient from '../lib/apiClient';

export const useEvents = (aggregateId?: string) => {
  return useQuery({
    queryKey: ['events', aggregateId],
    queryFn: () => aggregateId 
      ? apiClient.get<any[]>(`/events/aggregate/${aggregateId}`).then(res => res.data)
      : Promise.resolve([]),
    enabled: !!aggregateId
  });
};
