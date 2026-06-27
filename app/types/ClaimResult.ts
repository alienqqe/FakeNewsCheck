import type { EvidenceResult } from './EvidenceResult'

export type ClaimResult = {
  claim: string
  verdict: string
  confidence: number
  explanation: string
  evidence: EvidenceResult[]
}
