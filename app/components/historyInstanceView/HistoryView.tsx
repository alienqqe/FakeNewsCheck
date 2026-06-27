'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import AuthNav from '../AuthNav'
import { useQueryHistoryById } from '@/app/hooks/useQueryHistoryById'
import { useDeleteHistoryInstance } from '@/app/hooks/useDeleteHistoryInstance'
import {
  FactCheckHistoryItem,
  StoredClaimResult,
  StoredPredictionResult,
} from '@/app/types/HistoryResponse'
import { ClaimResult } from '@/app/types/ClaimResult'
import ProtectedContent from '../ProtectedContent'

type HistoryViewProps = {
  id: number
}

const verdictClassNames: Record<string, string> = {
  supported: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  refuted: 'bg-rose-50 text-rose-700 ring-rose-200',
  not_enough_evidence: 'bg-amber-50 text-amber-700 ring-amber-200',
}

const isArticleResult = (
  result: FactCheckHistoryItem['resultJson'],
): result is StoredPredictionResult => {
  return 'claims' in result || 'Claims' in result
}

const formatInputType = (inputType: string) => {
  if (inputType === 'url') {
    return 'Article URL'
  }

  if (inputType === 'text') {
    return 'Article text'
  }

  if (inputType === 'claim') {
    return 'Claim'
  }

  return inputType
}

const formatDate = (date: string) => {
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(date))
}

const formatVerdict = (verdict: string) => {
  return verdict.replaceAll('_', ' ')
}

const formatConfidence = (confidence: number) => {
  return `${Math.round(confidence * 100)}% model confidence`
}

const getClaimValue = (claim: StoredClaimResult) => {
  return {
    claim: claim.claim ?? claim.Claim ?? '',
    verdict: claim.verdict ?? claim.Verdict ?? 'not_enough_evidence',
    confidence: claim.confidence ?? claim.Confidence ?? 0,
    explanation: claim.explanation ?? claim.Explanation ?? '',
    evidence: claim.evidence ?? claim.Evidence ?? [],
  }
}

const getClaims = (item: FactCheckHistoryItem): ClaimResult[] => {
  if (isArticleResult(item.resultJson)) {
    return item.resultJson.claims ?? item.resultJson.Claims ?? []
  }

  return [getClaimValue(item.resultJson)]
}

const getHistoryStats = (item: FactCheckHistoryItem) => {
  if (isArticleResult(item.resultJson)) {
    return {
      supported:
        item.resultJson.supportedClaims ?? item.resultJson.SupportedClaims ?? 0,
      refuted:
        item.resultJson.refutedClaims ?? item.resultJson.RefutedClaims ?? 0,
      unknown:
        item.resultJson.notEnoughEvidenceClaims ??
        item.resultJson.NotEnoughEvidenceClaims ??
        0,
    }
  }

  const verdict = getClaimValue(item.resultJson).verdict

  return {
    supported: verdict === 'supported' ? 1 : 0,
    refuted: verdict === 'refuted' ? 1 : 0,
    unknown: verdict === 'not_enough_evidence' ? 1 : 0,
  }
}

const HistoryView = ({ id }: HistoryViewProps) => {
  const router = useRouter()
  const { data: historyResponse, error, isPending } = useQueryHistoryById(id)
  const deleteMutation = useDeleteHistoryInstance()

  const requestError =
    historyResponse?.ok === false ? historyResponse.error : null
  const historyItem = historyResponse?.ok ? historyResponse.data : null
  const claims = historyItem ? getClaims(historyItem) : []
  const stats = historyItem
    ? getHistoryStats(historyItem)
    : { supported: 0, refuted: 0, unknown: 0 }

  const handleDelete = async () => {
    const isSure = window.confirm(
      'Are you sure you want to delete this history item?',
    )

    if (!isSure) {
      return
    }

    const result = await deleteMutation.mutateAsync(id)

    if (result.ok) {
      router.push('/history')
    }
  }

  return (
    <main className='flex min-h-screen flex-col bg-zinc-50 text-zinc-950'>
      <header className='border-b border-zinc-200 bg-white px-6 py-5'>
        <div className='flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between'>
          <div>
            <div className='mb-2'>
              <Link
                href='/history'
                className='text-sm font-medium text-zinc-500 transition hover:text-zinc-950'
              >
                Back to history
              </Link>
            </div>
            <h1 className='text-xl font-semibold'>History check details</h1>
            <p className='mt-1 text-sm text-zinc-600'>
              Review the saved input, verdict counts, claims, and evidence.
            </p>
          </div>
          <AuthNav />
        </div>
      </header>

      <ProtectedContent>
        <section className='flex flex-1 justify-center px-6 py-10'>
          <div className='grid w-full max-w-6xl gap-6 lg:grid-cols-[minmax(0,1fr)_320px]'>
          <div className='min-w-0 space-y-6'>
            {isPending && (
              <>
                <div className='h-36 animate-pulse rounded-md bg-zinc-100' />
                <div className='h-96 animate-pulse rounded-md bg-zinc-100' />
              </>
            )}

            {(error || requestError) && (
              <div className='rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700'>
                {requestError || error?.message || 'Could not load history item.'}
              </div>
            )}

            {!isPending && !error && !requestError && !historyItem && (
              <div className='rounded-md border border-zinc-200 bg-white p-8 text-center shadow-sm'>
                <p className='text-sm font-medium text-zinc-950'>
                  History item not found
                </p>
                <p className='mt-1 text-sm text-zinc-600'>
                  This saved check may have been deleted.
                </p>
              </div>
            )}

            {historyItem && (
              <>
                <section className='rounded-md border border-zinc-200 bg-white p-5 shadow-sm'>
                  <div className='flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between'>
                    <div className='min-w-0'>
                      <span className='rounded-md bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700'>
                        {formatInputType(historyItem.inputType)}
                      </span>
                      <h2 className='mt-3 break-words text-lg font-semibold leading-7 text-zinc-950'>
                        {historyItem.inputValue}
                      </h2>
                      <p className='mt-2 text-sm text-zinc-600'>
                        Saved on {formatDate(historyItem.createdAt)}
                      </p>
                    </div>
                    <button
                      type='button'
                      onClick={handleDelete}
                      disabled={deleteMutation.isPending}
                      className='w-fit rounded-md px-3 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:text-rose-300'
                    >
                      {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </section>

                <section className='rounded-md border border-zinc-200 bg-white shadow-sm'>
                  <div className='border-b border-zinc-200 p-5'>
                    <h2 className='text-base font-semibold text-zinc-950'>
                      Claims checked
                    </h2>
                  </div>

                  <div className='space-y-4 p-5'>
                    {claims.map((claim, index) => (
                      <article
                        key={`${claim.claim}-${index}`}
                        className='rounded-md border border-zinc-200 bg-zinc-50 p-4'
                      >
                        <div className='flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between'>
                          <p className='break-words text-sm font-medium leading-6 text-zinc-950'>
                            {claim.claim}
                          </p>
                          <span
                            className={`w-fit shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold capitalize ring-1 ${
                              verdictClassNames[claim.verdict] ??
                              'bg-zinc-100 text-zinc-700 ring-zinc-200'
                            }`}
                          >
                            {formatVerdict(claim.verdict)}
                          </span>
                        </div>

                        <div className='mt-3 space-y-2 text-sm text-zinc-600'>
                          <p>{formatConfidence(claim.confidence)}</p>
                          <p className='break-words leading-6'>
                            {claim.explanation}
                          </p>
                        </div>

                        {claim.evidence.length > 0 && (
                          <div className='mt-4 space-y-3'>
                            <p className='text-sm font-medium text-zinc-950'>
                              Evidence used
                            </p>
                            {claim.evidence.map((evidence) => (
                              <a
                                key={`${claim.claim}-${evidence.url}`}
                                href={evidence.url}
                                target='_blank'
                                rel='noreferrer'
                                className='block rounded-md border border-zinc-200 bg-white p-3 transition hover:border-zinc-300 hover:bg-zinc-50'
                              >
                                <p className='break-words text-sm font-medium text-zinc-950'>
                                  {evidence.title}
                                </p>
                                <p className='mt-1 break-all text-xs text-zinc-500'>
                                  {evidence.url}
                                </p>
                                <p className='mt-2 break-words text-sm leading-6 text-zinc-600'>
                                  {evidence.content}
                                </p>
                              </a>
                            ))}
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                </section>
              </>
            )}
          </div>

          <aside className='space-y-4'>
            <section className='rounded-md border border-zinc-200 bg-white p-5 shadow-sm'>
              <h2 className='text-base font-semibold text-zinc-950'>Summary</h2>
              <div className='mt-4 grid gap-3'>
                <div className='rounded-md bg-emerald-50 px-3 py-2'>
                  <p className='text-lg font-semibold text-emerald-700'>
                    {stats.supported}
                  </p>
                  <p className='text-sm text-emerald-700'>Supported</p>
                </div>
                <div className='rounded-md bg-rose-50 px-3 py-2'>
                  <p className='text-lg font-semibold text-rose-700'>
                    {stats.refuted}
                  </p>
                  <p className='text-sm text-rose-700'>Refuted</p>
                </div>
                <div className='rounded-md bg-amber-50 px-3 py-2'>
                  <p className='text-lg font-semibold text-amber-700'>
                    {stats.unknown}
                  </p>
                  <p className='text-sm text-amber-700'>Not enough evidence</p>
                </div>
              </div>
            </section>

            <section className='rounded-md border border-zinc-200 bg-white p-5 shadow-sm'>
              <h2 className='text-base font-semibold text-zinc-950'>
                Original input
              </h2>
              <p className='mt-3 break-words text-sm leading-6 text-zinc-600'>
                {historyItem?.inputValue ?? 'Loading saved input...'}
              </p>
            </section>
          </aside>
          </div>
        </section>
      </ProtectedContent>
    </main>
  )
}

export default HistoryView
