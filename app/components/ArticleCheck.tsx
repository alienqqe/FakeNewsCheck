'use client'

import ResultsBox from './ResultsBox'
import InputField from './InputField'
import { useArticleStore } from '../store/useArticleStore'

const ArticleCheck = () => {
  const predictionResult = useArticleStore((state) => state.predictionResult)

  return (
    <div className='min-w-0'>
      <h2 className='mb-4 text-center text-2xl font-semibold lg:text-left'>
        Check an article
      </h2>
      <InputField />
      {predictionResult && (
        <ResultsBox type='article' result={predictionResult} />
      )}
    </div>
  )
}

export default ArticleCheck
