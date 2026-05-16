import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { pipelineApi } from '../api/pipelineApi';

export const useInnovations = (school?: string) => {
  const queryClient = useQueryClient();

  const innovationsQuery = useQuery({
    queryKey: ['innovations', school],
    queryFn: () => pipelineApi.getAll(school).then((res) => res.data),
  });

  const advanceMutation = useMutation({
    mutationFn: (id: string) => pipelineApi.updateTrl(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['innovations'] });
      queryClient.invalidateQueries({ queryKey: ['impact-dashboard'] });
    },
  });

  const prototypeStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => 
      pipelineApi.updatePrototypeStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['innovations'] });
    },
  });

  const createInnovationMutation = useMutation({
    mutationFn: async ({ innovation, teamMembers }: { innovation: any, teamMembers?: any[] }) => {
      const { data: newInnovation } = await pipelineApi.create(innovation);
      
      if (innovation.isTeam && teamMembers && teamMembers.length > 0) {
        await pipelineApi.addMembers(newInnovation.id, teamMembers);
      }
      
      return newInnovation;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['innovations'] });
      return data;
    },
  });

  return {
    innovations: innovationsQuery.data ?? [],
    isLoading: innovationsQuery.isLoading,
    advanceStage: advanceMutation.mutate,
    updatePrototypeStatus: prototypeStatusMutation.mutate,
    createInnovation: createInnovationMutation.mutateAsync, // Use mutateAsync for orchestrated calls
  };
};
