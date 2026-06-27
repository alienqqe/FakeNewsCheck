import { useMutation } from '@tanstack/react-query'
import { requestApi } from '../utils/requestApi'
import { ClaimResult } from '../types/ClaimResult'
import { useRefreshTokenMutation } from './useRefreshTokenMutation'

export function useSingleClaimMutation() {
  const refreshTokenMutation = useRefreshTokenMutation()

  return useMutation({
    mutationFn: ({ singleClaim }: { singleClaim: string }) => {
      return requestApi<ClaimResult>(
        '/api/predictions/fact-check-claim',
        {
          method: 'POST',
          body: JSON.stringify({ claim: singleClaim }),
        },
        refreshTokenMutation.mutateAsync,
      )
    },
  })
}
