'use client'

import SingleClaimInputField from './SingleClaimInputField'
import { useArticleStore } from '../store/useArticleStore'
import ResultsBox from './ResultsBox'

const SingleClaimCheck = () => {
  const claimResult = useArticleStore((state) => state.claimResult)

  return (
    <aside className='min-w-0 border-t border-zinc-200 pt-8 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0'>
      <h2 className='mb-4 text-center text-2xl font-semibold lg:text-left'>
        Check a claim
      </h2>
      <SingleClaimInputField />

      {claimResult && <ResultsBox type='claim' result={claimResult} />}
    </aside>
  )
}

export default SingleClaimCheck
