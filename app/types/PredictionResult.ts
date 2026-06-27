import { ClaimResult } from './ClaimResult'

export type PredictionResult = {
  totalClaims: number
  totalDetectedClaims: number
  claimOffset: number
  claimLimit: number
  hasMoreClaims: boolean
  supportedClaims: number
  refutedClaims: number
  notEnoughEvidenceClaims: number
  claims: ClaimResult[]
}
