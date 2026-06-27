import { useQuery } from '@tanstack/react-query'
import { requestApi } from '../utils/requestApi'
import { HistoryResponse } from '../types/HistoryResponse'
import { useRefreshTokenMutation } from './useRefreshTokenMutation'

export function useQueryHistory() {
  const refreshTokenMutation = useRefreshTokenMutation()

  return useQuery({
    queryKey: ['history'],
    queryFn: async () =>
      requestApi<HistoryResponse>(
        '/api/history',
        {
          method: 'GET',
        },
        refreshTokenMutation.mutateAsync,
      ),
  })
}
