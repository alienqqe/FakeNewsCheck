import { useMutation } from '@tanstack/react-query'
import { requestApi } from '../utils/requestApi'
import { PredictionResult } from '../types/PredictionResult'
import { useRefreshTokenMutation } from './useRefreshTokenMutation'

type PredictUrlRequest = {
  url: string
  claimOffset: number
  claimLimit?: number
}

export function usePredictUrlMutation() {
  const refreshTokenMutation = useRefreshTokenMutation()

  return useMutation({
    mutationFn: ({ url, claimOffset, claimLimit = 5 }: PredictUrlRequest) => {
      return requestApi<PredictionResult>(
        '/api/predictions/fact-check-url',
        {
          method: 'POST',
          body: JSON.stringify({ url, claimOffset, claimLimit }),
        },
        refreshTokenMutation.mutateAsync,
      )
    },
  })
}
