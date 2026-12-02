'use client'

import { useState } from 'react'
import { useArticleStore } from '@/app/store/useArticleStore'
import { usePredictTextMutation } from '../hooks/usePredictTextMutation'
import { usePredictUrlMutation } from '../hooks/usePredictUrlMutation'
import { useModelReadiness } from '../hooks/useModelReadiness'
import ModelReadinessNotice from './ModelReadinessNotice'

const InputField = () => {
  const articleLink = useArticleStore((state) => state.articleLink)
  const articleText = useArticleStore((state) => state.articleText)
  const claimOffset = useArticleStore((state) => state.claimOffset)
  const setArticleLink = useArticleStore((state) => state.setArticleLink)
  const setArticleText = useArticleStore((state) => state.setArticleText)
  const setClaimOffset = useArticleStore((state) => state.setClaimOffset)
  const setPredictionResult = useArticleStore(
    (state) => state.setPredictionResult,
  )
  const clearPredictionResult = useArticleStore(
    (state) => state.clearPredictionResult,
  )
  const clearClaimResult = useArticleStore((state) => state.clearClaimResult)
  const predictByTextMutation = usePredictTextMutation()
  const predictByUrlMutation = usePredictUrlMutation()
  const isCheckingUrl = predictByUrlMutation.isPending
  const isCheckingText = predictByTextMutation.isPending
  const isChecking = isCheckingUrl || isCheckingText
  const [claimOffsetInput, setClaimOffsetInput] = useState(
    String(claimOffset),
  )
  const [requestError, setRequestError] = useState('')
  const { notice, resetReadiness, handleModelError } = useModelReadiness()

  const getClaimOffsetValue = () => {
    if (claimOffsetInput.trim() === '') {
      return 0
    }

    return Math.max(0, Number(claimOffsetInput) || 0)
  }

  const handleClaimOffsetChange = (value: string) => {
    setClaimOffsetInput(value)

    if (value.trim() !== '') {
      setClaimOffset(Math.max(0, Number(value) || 0))
    }
  }

  const handleFakeUrlCheck = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!articleLink.trim()) {
      return
    }

    clearPredictionResult()
    clearClaimResult()
    setRequestError('')
    resetReadiness()

    const res = await predictByUrlMutation.mutateAsync({
      url: articleLink,
      claimOffset: getClaimOffsetValue(),
    })

    if (res.ok) {
      setPredictionResult(res.data)
    } else {
      setRequestError(res.error)
      handleModelError(res)
    }
  }

  const handleFakeTextCheck = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!articleText.trim()) {
      return
    }

    clearPredictionResult()
    clearClaimResult()
    setRequestError('')
    resetReadiness()

    const res = await predictByTextMutation.mutateAsync({
      text: articleText,
      claimOffset: getClaimOffsetValue(),
    })

    if (res.ok) {
      setPredictionResult(res.data)
    } else {
      setRequestError(res.error)
      handleModelError(res)
    }
  }

  return (
    <div className='w-full'>
      <div className='mb-4 flex items-center justify-center gap-3'>
        <label
          className='text-sm font-medium text-zinc-700'
          htmlFor='claim-offset'
        >
          Claim offset
        </label>
        <input
          id='claim-offset'
          type='number'
          min={0}
          step={5}
          value={claimOffsetInput}
          onChange={(e) => handleClaimOffsetChange(e.target.value)}
          onBlur={() => {
            const normalizedClaimOffset = getClaimOffsetValue()

            setClaimOffsetInput(String(normalizedClaimOffset))
            setClaimOffset(normalizedClaimOffset)
          }}
          disabled={isChecking}
          className='h-10 w-24 rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 outline-none transition focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10'
        />
      </div>

      <form
        className='flex w-full flex-col gap-3 sm:flex-row'
        onSubmit={handleFakeUrlCheck}
        aria-busy={isCheckingUrl}
      >
        <label className='sr-only' htmlFor='article-link'>
          Article link
        </label>
        <input
          id='article-link'
          type='text'
          placeholder='Enter link to the article'
          value={articleLink}
          onChange={(e) => setArticleLink(e.target.value)}
          disabled={isChecking}
          className='min-h-12 flex-1 rounded-md border border-zinc-300 bg-white px-4 text-base text-zinc-950 outline-none transition focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10'
        />
        <button
          type='submit'
          disabled={isChecking || !articleLink.trim()}
          className='inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-zinc-950 px-5 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-400'
        >
          {isCheckingUrl && (
            <span className='h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white' />
          )}
          {isCheckingUrl ? 'Checking...' : 'Check'}
        </button>
      </form>

      <div className='my-5 flex items-center gap-4'>
        <div className='h-px flex-1 bg-zinc-200' />
        <span className='text-sm font-medium text-zinc-500'>or</span>
        <div className='h-px flex-1 bg-zinc-200' />
      </div>

      <form
        className='space-y-3'
        onSubmit={handleFakeTextCheck}
        aria-busy={isCheckingText}
      >
        <label
          className='mb-2 block text-sm font-medium text-zinc-700'
          htmlFor='article-text'
        >
          Paste the article text
        </label>
        <textarea
          id='article-text'
          placeholder='Paste the full article text here'
          value={articleText}
          onChange={(e) => setArticleText(e.target.value)}
          disabled={isChecking}
          className='min-h-36 w-full resize-y rounded-md border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-950 outline-none transition focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10'
        />
        <button
          type='submit'
          disabled={isChecking || !articleText.trim()}
          className='inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-zinc-950 px-5 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-400 sm:w-auto'
        >
          {isCheckingText && (
            <span className='h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white' />
          )}
          {isCheckingText ? 'Checking...' : 'Check'}
        </button>
      </form>

      {isChecking && (
        <div className='mt-5 rounded-md border border-zinc-200 bg-white p-4 text-sm text-zinc-700 shadow-sm'>
          <div className='flex items-center gap-3'>
            <span className='h-4 w-4 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-900' />
            <span>Checking claims and gathering evidence...</span>
          </div>
        </div>
      )}

      {!isChecking && <ModelReadinessNotice notice={notice} startupMessage={requestError} />}

      {requestError && !isChecking && !notice && (
        <div className='mt-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700'>
          {requestError}
        </div>
      )}
    </div>
  )
}

export default InputField
