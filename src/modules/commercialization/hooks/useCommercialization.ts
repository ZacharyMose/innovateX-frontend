import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../../../shared/lib/apiClient';
import type { Deal } from '../../../shared/types/domain';

export const useCommercialization = (innovationId?: string) => {
  const queryClient = useQueryClient();

  const dealsQuery = useQuery({
    queryKey: ['commercialization-deals', innovationId],
    queryFn: () => innovationId 
      ? apiClient.get<Deal[]>(`/commercialization/deals/innovation/${innovationId}`).then(res => res.data)
      : Promise.resolve([]),
    enabled: !!innovationId
  });

  const approveMutation = useMutation({
    mutationFn: (dealId: string) => apiClient.patch(`/commercialization/deals/${dealId}/approve`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['commercialization-deals'] });
      queryClient.invalidateQueries({ queryKey: ['innovations'] });
    },
  });

  return {
    deals: dealsQuery.data ?? [],
    isLoading: dealsQuery.isLoading,
    approveDeal: approveMutation.mutate,
  };
};
