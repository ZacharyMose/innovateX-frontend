import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../../../shared/lib/apiClient';
import type { User } from '../../../shared/types/domain';

export const useUsers = () => {
  const queryClient = useQueryClient();

  const usersQuery = useQuery({
    queryKey: ['users'],
    queryFn: () => apiClient.get<User[]>('/auth/users')
      .then(res => res.data)
      .catch(err => {
        console.error("User Fetch Error:", err.response?.status, err.response?.data);
        throw err;
      }),
  });

  const provisionMutation = useMutation({
    mutationFn: (data: any) => apiClient.post('/auth/register', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });

  const approveMutation = useMutation({
    mutationFn: ({ userId, role, investorType }: { userId: string, role: string, investorType?: string }) => 
      apiClient.post(`/auth/users/${userId}/approve`, { role, investorType }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });

  return {
    data: usersQuery.data,
    isLoading: usersQuery.isLoading,
    isError: usersQuery.isError,
    provisionUser: provisionMutation.mutateAsync,
    approveUser: approveMutation.mutate,
  };
};
