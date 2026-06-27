import { useQuery } from '@tanstack/react-query'
import { requestApi } from '../utils/requestApi'
import { FactCheckHistoryItem } from '../types/HistoryResponse'
import { useRefreshTokenMutation } from './useRefreshTokenMutation'

export function useQueryHistoryById(id: number) {
  const refreshTokenMutation = useRefreshTokenMutation()

  return useQuery({
    queryKey: ['history', id],
    queryFn: async () =>
      requestApi<FactCheckHistoryItem>(
        `/api/history/${id}`,
        {
          method: 'GET',
        },
        refreshTokenMutation.mutateAsync,
      ),
    enabled: Number.isFinite(id),
  })
}
