import { ClaimResult } from './ClaimResult'
import { PredictionResult } from './PredictionResult'

export type StoredPredictionResult = PredictionResult &
  Partial<{
    Claims: ClaimResult[]
    ClaimLimit: number
    ClaimOffset: number
    TotalClaims: number
    HasMoreClaims: boolean
    RefutedClaims: number
    SupportedClaims: number
    TotalDetectedClaims: number
    NotEnoughEvidenceClaims: number
  }>

export type StoredClaimResult = ClaimResult &
  Partial<{
    Claim: string
    Verdict: string
    Confidence: number
    Explanation: string
    Evidence: ClaimResult['evidence']
  }>

export type HistoryResultJson = StoredPredictionResult | StoredClaimResult

export type FactCheckHistoryItem = {
  id: number
  inputType: string
  inputValue: string
  resultJson: HistoryResultJson
  createdAt: string
}

export type HistoryResponse = {
  items: FactCheckHistoryItem[]
}
