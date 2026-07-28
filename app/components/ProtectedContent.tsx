'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '../store/useAuthStore'
import AuthLoadingState from './AuthLoadingState'

const ProtectedContent = ({ children }: { children: React.ReactNode }) => {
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

  return children
}

export default ProtectedContent
