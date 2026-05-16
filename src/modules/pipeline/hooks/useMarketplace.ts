import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { pipelineApi } from '../api/pipelineApi';

export const useMarketplace = (filters?: any) => {
  const queryClient = useQueryClient();

  const marketplaceQuery = useQuery({
    queryKey: ['marketplace', filters],
    queryFn: () => pipelineApi.getMarketplace(filters).then(res => res.data),
  });

  const recommendationsQuery = useQuery({
    queryKey: ['recommendations'],
    queryFn: () => pipelineApi.getRecommendations().then(res => res.data),
  });

  const savedQuery = useQuery({
    queryKey: ['saved-innovations'],
    queryFn: () => pipelineApi.getSaved().then(res => res.data),
  });

  const saveMutation = useMutation({
    mutationFn: (id: string) => pipelineApi.save(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['saved-innovations'] }),
  });

  const unsaveMutation = useMutation({
    mutationFn: (id: string) => pipelineApi.unsave(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['saved-innovations'] }),
  });

  const interestMutation = useMutation({
    mutationFn: (id: string) => pipelineApi.expressInterest(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['innovations'] }),
  });

  const financialsRequestMutation = useMutation({
    mutationFn: (id: string) => pipelineApi.requestFinancials(id),
  });

  return {
    marketplace: marketplaceQuery.data ?? [],
    recommendations: recommendationsQuery.data ?? [],
    saved: savedQuery.data ?? [],
    isLoading: marketplaceQuery.isLoading || recommendationsQuery.isLoading || savedQuery.isLoading,
    save: saveMutation.mutate,
    unsave: unsaveMutation.mutate,
    expressInterest: interestMutation.mutate,
    requestFinancials: financialsRequestMutation.mutate,
  };
};

export const useInnovationFinancials = (id: string) => {
  return useQuery({
    queryKey: ['innovation-financials', id],
    queryFn: () => pipelineApi.getFinancials(id).then(res => res.data),
    enabled: !!id
  });
};
