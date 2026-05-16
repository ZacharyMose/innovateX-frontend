import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { impactApi } from '../api/impactApi';
import type { ImpactMetricPayload } from '../api/impactApi';

export const useImpact = () => {
  return useQuery({
    queryKey: ['impact-dashboard'],
    queryFn: () => impactApi.getDashboard().then((res) => res.data),
  });
};

export const useRecordImpact = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: ImpactMetricPayload) => impactApi.recordMetric(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['impact-dashboard'] });
    },
  });
};
