import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ipApi } from '../api/ipApi';

export const useIP = (innovationId?: string) => {
  const queryClient = useQueryClient();

  const ipQuery = useQuery({
    queryKey: ['ip-disclosures', innovationId],
    queryFn: () => innovationId ? ipApi.getByInnovation(innovationId).then(res => res.data) : Promise.resolve([]),
    enabled: !!innovationId
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => 
      ipApi.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ip-disclosures'] });
    },
  });

  return {
    disclosures: ipQuery.data ?? [],
    isLoading: ipQuery.isLoading,
    updateStatus: updateStatusMutation.mutate,
  };
};
