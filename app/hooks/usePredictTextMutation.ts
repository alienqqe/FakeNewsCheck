import { useMutation } from '@tanstack/react-query'
import { requestApi } from '../utils/requestApi'
import { PredictionResult } from '../types/PredictionResult'
import { useRefreshTokenMutation } from './useRefreshTokenMutation'

type PredictTextRequest = {
  text: string
  claimOffset: number
  claimLimit?: number
}

export function usePredictTextMutation() {
  const refreshTokenMutation = useRefreshTokenMutation()

  return useMutation({
    mutationFn: ({ text, claimOffset, claimLimit = 5 }: PredictTextRequest) => {
      return requestApi<PredictionResult>(
        '/api/predictions/fact-check-text',
        {
          method: 'POST',
          body: JSON.stringify({ text, claimOffset, claimLimit }),
        },
        refreshTokenMutation.mutateAsync,
      )
    },
  })
}
