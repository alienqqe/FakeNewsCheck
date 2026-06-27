'use client'

import { useDeleteHistoryInstance } from '@/app/hooks/useDeleteHistoryInstance'
import { useQueryHistory } from '@/app/hooks/useQueryHistory'
import { useArticleStore } from '@/app/store/useArticleStore'
import {
  FactCheckHistoryItem,
  StoredClaimResult,
  StoredPredictionResult,
} from '@/app/types/HistoryResponse'
import { useRouter } from 'next/navigation'

const INPUT_PREVIEW_LENGTH = 220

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

const shouldCollapseInput = (item: FactCheckHistoryItem) => {
  return item.inputType === 'text' && item.inputValue.length > INPUT_PREVIEW_LENGTH
}

const getInputPreview = (inputValue: string) => {
  if (inputValue.length <= INPUT_PREVIEW_LENGTH) {
    return inputValue
  }

  return `${inputValue.slice(0, INPUT_PREVIEW_LENGTH).trim()}...`
}

const getHistoryStats = (item: FactCheckHistoryItem) => {
  if (isArticleResult(item.resultJson)) {
    const totalClaims =
      item.resultJson.totalClaims ??
      item.resultJson.TotalClaims ??
      item.resultJson.claims?.length ??
      item.resultJson.Claims?.length ??
      0

    return {
      supported:
        item.resultJson.supportedClaims ?? item.resultJson.SupportedClaims ?? 0,
      refuted:
        item.resultJson.refutedClaims ?? item.resultJson.RefutedClaims ?? 0,
      unknown:
        item.resultJson.notEnoughEvidenceClaims ??
        item.resultJson.NotEnoughEvidenceClaims ??
        0,
      summary: `${totalClaims} claims checked`,
    }
  }

  const claimResult = item.resultJson as StoredClaimResult
  const verdict = claimResult.verdict ?? claimResult.Verdict ?? ''

  return {
    supported: verdict === 'supported' ? 1 : 0,
    refuted: verdict === 'refuted' ? 1 : 0,
    unknown: verdict === 'not_enough_evidence' ? 1 : 0,
    summary: 'Single claim check',
  }
}

const HistoryList = () => {
  const {
    data: historyResponse,
    error,
    isFetching,
    isPending,
  } = useQueryHistory()
  const deleteMutation = useDeleteHistoryInstance()
  const router = useRouter()
  const searchFilter = useArticleStore((state) => state.searchFilter)

  const handleViewClick = (id: number) => {
    router.push(`/history/${id}`)
  }

  const handleDeleteInstance = (id: number) => {
    const isSure = confirm(
      'Are you sure you want to delete that history instance?',
    )

    if (!isSure) return

    deleteMutation.mutate(id)
  }

  const historyItems = historyResponse?.ok ? historyResponse.data.items : []
  const normalizedSearchFilter = searchFilter.trim().toLowerCase()

  const filteredHistoryItems = normalizedSearchFilter
    ? historyItems.filter((item) =>
        item.inputValue.toLowerCase().includes(normalizedSearchFilter),
      )
    : historyItems

  const requestError =
    historyResponse?.ok === false ? historyResponse.error : null

  return (
    <section className='rounded-md border border-zinc-200 bg-white shadow-sm'>
      <div className='flex items-center justify-between gap-3 border-b border-zinc-200 p-4'>
        <h2 className='text-base font-semibold text-zinc-950'>Saved checks</h2>
        {isFetching && !isPending && (
          <span className='flex items-center gap-2 text-sm text-zinc-500'>
            <span className='h-3.5 w-3.5 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-900' />
            Updating
          </span>
        )}
      </div>

      {isPending && (
        <div className='space-y-3 p-4'>
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className='h-24 animate-pulse rounded-md bg-zinc-100'
            />
          ))}
        </div>
      )}

      {(error || requestError) && (
        <div className='p-4'>
          <div className='rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700'>
            {requestError || error?.message || 'Could not load history.'}
          </div>
        </div>
      )}

      {!isPending && !error && !requestError && historyItems.length === 0 && (
        <div className='p-8 text-center'>
          <p className='text-sm font-medium text-zinc-950'>
            No saved checks yet
          </p>
          <p className='mt-1 text-sm text-zinc-600'>
            Your article and claim checks will appear here after you save them.
          </p>
        </div>
      )}

      {!isPending &&
        !error &&
        !requestError &&
        historyItems.length > 0 &&
        filteredHistoryItems.length === 0 && (
          <div className='p-8 text-center'>
            <p className='text-sm font-medium text-zinc-950'>
              No matching checks
            </p>
            <p className='mt-1 text-sm text-zinc-600'>
              Try a different search term.
            </p>
          </div>
        )}

      <div className='divide-y divide-zinc-200'>
        {!isPending &&
          !error &&
          !requestError &&
          filteredHistoryItems.map((item) => {
            const stats = getHistoryStats(item)

            return (
              <article
                key={item.id}
                className='grid gap-4 p-4 transition hover:bg-zinc-50 lg:grid-cols-[minmax(0,1fr)_320px_auto]'
              >
                <div className='min-w-0'>
                  <div className='flex flex-wrap items-center gap-2'>
                    <span className='rounded-md bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700'>
                      {formatInputType(item.inputType)}
                    </span>
                    <span className='text-sm text-zinc-500'>
                      {formatDate(item.createdAt)}
                    </span>
                  </div>
                  <h3 className='mt-2 break-words text-sm font-semibold leading-6 text-zinc-950'>
                    {getInputPreview(item.inputValue)}
                  </h3>
                  {shouldCollapseInput(item) && (
                    <details className='mt-3 rounded-md border border-zinc-200 bg-white px-3 py-2'>
                      <summary className='cursor-pointer text-sm font-medium text-zinc-700 transition hover:text-zinc-950'>
                        Show full article text
                      </summary>
                      <p className='mt-3 max-h-56 overflow-y-auto whitespace-pre-wrap break-words rounded-md bg-zinc-50 p-3 text-sm font-normal leading-6 text-zinc-600'>
                        {item.inputValue}
                      </p>
                    </details>
                  )}
                  <p className='mt-1 text-sm text-zinc-600'>{stats.summary}</p>
                </div>

                <div className='grid grid-cols-3 gap-2 text-center'>
                  <div className='rounded-md bg-emerald-50 px-3 py-2'>
                    <p className='text-sm font-semibold text-emerald-700'>
                      {stats.supported}
                    </p>
                    <p className='text-xs text-emerald-700'>Supported</p>
                  </div>
                  <div className='rounded-md bg-rose-50 px-3 py-2'>
                    <p className='text-sm font-semibold text-rose-700'>
                      {stats.refuted}
                    </p>
                    <p className='text-xs text-rose-700'>Refuted</p>
                  </div>
                  <div className='rounded-md bg-amber-50 px-3 py-2'>
                    <p className='text-sm font-semibold text-amber-700'>
                      {stats.unknown}
                    </p>
                    <p className='text-xs text-amber-700'>Unknown</p>
                  </div>
                </div>

                <div className='flex items-start justify-end gap-2'>
                  <button
                    type='button'
                    onClick={() => handleViewClick(item.id)}
                    className='rounded-md border border-zinc-200 px-3 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100'
                  >
                    View
                  </button>
                  <button
                    type='button'
                    className='rounded-md px-3 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50'
                    onClick={() => handleDeleteInstance(item.id)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            )
          })}
      </div>
    </section>
  )
}

export default HistoryList
