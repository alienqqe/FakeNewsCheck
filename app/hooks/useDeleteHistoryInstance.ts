import { useMutation, useQueryClient } from '@tanstack/react-query'
import { requestApi } from '../utils/requestApi'
import { useRefreshTokenMutation } from './useRefreshTokenMutation'

export function useDeleteHistoryInstance() {
  const queryClient = useQueryClient()
  const refreshTokenMutation = useRefreshTokenMutation()

  return useMutation({
    mutationKey: ['history', 'delete'],
    mutationFn: async (id: number) => {
      return requestApi<void>(
        `/api/history/${id}`,
        {
          method: 'DELETE',
        },
        refreshTokenMutation.mutateAsync,
      )
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['history'] })
    },
  })
}
