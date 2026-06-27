import ClaimCard from './ClaimCard'
import type { ClaimResult } from '../types/ClaimResult'
import type { PredictionResult } from '../types/PredictionResult'

type ResultsBoxProps =
  | {
      type: 'article'
      result: PredictionResult
    }
  | {
      type: 'claim'
      result: ClaimResult
    }

const ResultsBox = ({ type, result }: ResultsBoxProps) => {
  const claims = type === 'article' ? result.claims : [result]
  const isClaimResult = type === 'claim'

  return (
    <section
      className={`mt-6 min-w-0 rounded-md border border-zinc-200 bg-white shadow-sm ${
        isClaimResult ? 'p-4' : 'p-5'
      }`}
    >
      <h3 className={isClaimResult ? 'text-base font-semibold' : 'text-lg font-semibold'}>
        {type === 'article' ? 'Fact-check results' : 'Claim result'}
      </h3>

      {type === 'article' && (
        <div className='mt-4 grid gap-3 sm:grid-cols-3'>
          <div>{result.supportedClaims} Supported</div>
          <div>{result.refutedClaims} Refuted</div>
          <div>{result.notEnoughEvidenceClaims} Not enough evidence</div>
        </div>
      )}

      <div className='mt-5 space-y-4'>
        {claims.map((claim) => (
          <ClaimCard key={claim.claim} claim={claim} compact={isClaimResult} />
        ))}
      </div>
    </section>
  )
}

export default ResultsBox
