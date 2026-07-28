'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import ArticleCheck from './ArticleCheck'
import SingleClaimCheck from './SingleClaimCheck'
import { useAuthStore } from '../store/useAuthStore'
import AuthLoadingState from './AuthLoadingState'

const FactCheckSection = () => {
  const router = useRouter()
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const isAuthReady = useAuthStore((state) => state.isAuthReady)

  useEffect(() => {
    if (isAuthReady && !isAuthenticated) {
      router.replace('/login')
    }
  }, [isAuthReady, isAuthenticated, router])

  if (!isAuthReady || !isAuthenticated) {
    return <AuthLoadingState />
  }

  return (
    <div className='grid w-full max-w-6xl gap-8 lg:grid-cols-[minmax(0,1fr)_360px]'>
      <ArticleCheck />
      <SingleClaimCheck />
    </div>
  )
}

export default FactCheckSection
