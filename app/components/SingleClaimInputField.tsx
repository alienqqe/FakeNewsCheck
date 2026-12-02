'use client'

import { useState } from 'react'
import { useSingleClaimMutation } from '../hooks/useSingleClaimMutation'
import { useArticleStore } from '../store/useArticleStore'
import { useModelReadiness } from '../hooks/useModelReadiness'
import ModelReadinessNotice from './ModelReadinessNotice'

const SingleClaimInputField = () => {
  const singleClaim = useArticleStore((state) => state.singleClaim)
  const setSingleClaim = useArticleStore((state) => state.setSingleClaim)
  const setClaimResult = useArticleStore((state) => state.setClaimResult)
  const clearClaimResult = useArticleStore((state) => state.clearClaimResult)
  const clearPredictionResult = useArticleStore(
    (state) => state.clearPredictionResult,
  )

  const singleClaimMutation = useSingleClaimMutation()
  const isChecking = singleClaimMutation.isPending
  const [requestError, setRequestError] = useState('')
  const { notice, resetReadiness, handleModelError } = useModelReadiness()

  const handleSingleClaimCheck = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!singleClaim.trim()) {
      return
    }

    clearClaimResult()
    clearPredictionResult()
    setRequestError('')
    resetReadiness()

    const response = await singleClaimMutation.mutateAsync({ singleClaim })

    if (response.ok) {
      setClaimResult(response.data)
    } else {
      setRequestError(response.error)
      handleModelError(response)
    }
  }

  return (
    <form className='space-y-3' onSubmit={handleSingleClaimCheck}>
      <label
        className='mb-2 block text-sm font-medium text-zinc-700'
        htmlFor='single-claim'
      >
        Claim
      </label>
      <textarea
        id='single-claim'
        placeholder='Enter a claim to check'
        value={singleClaim}
        onChange={(e) => setSingleClaim(e.target.value)}
        disabled={isChecking}
        className='min-h-36 w-full resize-y rounded-md border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-950 outline-none transition focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10'
      />
      <button
        type='submit'
        disabled={isChecking || !singleClaim.trim()}
        className='inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-zinc-950 px-5 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-400 sm:w-auto'
      >
        {isChecking && (
          <span className='h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white' />
        )}
        {isChecking ? 'Checking...' : 'Check'}
      </button>

      {!isChecking && <ModelReadinessNotice notice={notice} startupMessage={requestError} />}

      {requestError && !isChecking && !notice && (
        <div className='rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700'>
          {requestError}
        </div>
      )}
    </form>
  )
}

export default SingleClaimInputField
