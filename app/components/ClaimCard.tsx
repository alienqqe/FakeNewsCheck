import type { ClaimResult } from '../types/ClaimResult'

const verdictStyles: Record<string, string> = {
  supported: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  refuted: 'bg-rose-50 text-rose-700 ring-rose-200',
  not_enough_evidence: 'bg-amber-50 text-amber-700 ring-amber-200',
}

const formatVerdict = (verdict: string) => {
  return verdict.replaceAll('_', ' ')
}

const getVerdictStyle = (verdict: string) => {
  return verdictStyles[verdict] ?? 'bg-zinc-100 text-zinc-700 ring-zinc-200'
}

const formatConfidence = (confidence: number) => {
  return `${Math.round(confidence * 100)}% model confidence`
}

const getConfidenceNote = (confidence: number) => {
  if (confidence < 0.65) {
    return 'Low certainty. Treat this verdict as tentative.'
  }

  if (confidence < 0.8) {
    return 'Moderate certainty.'
  }

  return 'High certainty.'
}

const trimSnippet = (content: string, maxLength = 220) => {
  if (content.length <= maxLength) {
    return content
  }

  return `${content.slice(0, maxLength).trim()}...`
}

const ClaimCard = ({
  claim,
  compact = false,
}: {
  claim: ClaimResult
  compact?: boolean
}) => {
  return (
    <article className='min-w-0 rounded-md border border-zinc-200 bg-zinc-50 p-4'>
      <div
        className={
          compact
            ? 'flex flex-col gap-3'
            : 'flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between'
        }
      >
        <p className='min-w-0 break-words text-sm font-medium leading-6 text-zinc-950'>
          {claim.claim}
        </p>
        <span
          className={`w-fit shrink-0 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-semibold capitalize ring-1 ${getVerdictStyle(claim.verdict)}`}
        >
          {formatVerdict(claim.verdict)}
        </span>
      </div>

      <div className='mt-3 space-y-2 text-sm text-zinc-600'>
        <div className='flex flex-wrap items-center gap-2 leading-6'>
          <span>{formatConfidence(claim.confidence)}</span>
          <span className='text-zinc-400'>·</span>
          <span>{getConfidenceNote(claim.confidence)}</span>
        </div>
        <p className='break-words leading-6'>{claim.explanation}</p>
      </div>

      {claim.evidence.length > 0 && (
        <div className='mt-4 space-y-3'>
          <p className='text-sm font-semibold text-zinc-700'>Evidence used</p>
          <div className={compact ? 'max-h-96 space-y-3 overflow-y-auto pr-1' : 'space-y-3'}>
            {claim.evidence.map((evidence) => (
              <a
                key={`${claim.claim}-${evidence.url}`}
                href={evidence.url}
                target='_blank'
                rel='noreferrer'
                className='block min-w-0 overflow-hidden rounded-md border border-zinc-200 bg-white p-3 transition hover:border-zinc-300 hover:bg-zinc-50'
              >
                <p className='break-words text-sm font-medium leading-5 text-zinc-950'>
                  {evidence.title}
                </p>
                <p className='mt-1 break-all text-xs leading-5 text-zinc-500'>
                  {evidence.url}
                </p>
                <p className='mt-2 break-words text-sm leading-6 text-zinc-700'>
                  {trimSnippet(evidence.content, compact ? 160 : 220)}
                </p>
              </a>
            ))}
          </div>
        </div>
      )}
    </article>
  )
}

export default ClaimCard
