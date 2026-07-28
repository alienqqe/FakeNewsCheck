'use client'

import { useEffect } from 'react'
import { useRef } from 'react'
import { useRefreshTokenMutation } from '../hooks/useRefreshTokenMutation'
import { useAuthStore } from '../store/useAuthStore'

const AuthInitializer = () => {
  const hasRestoredAuth = useRef(false)
  const { mutateAsync: refreshAccessToken } = useRefreshTokenMutation()
  const setAuthReady = useAuthStore((state) => state.setAuthReady)

  useEffect(() => {
    if (hasRestoredAuth.current) {
      return
    }

    hasRestoredAuth.current = true

    const restoreAuth = async () => {
      try {
        await refreshAccessToken()
      } finally {
        setAuthReady()
      }
    }

    restoreAuth()
  }, [refreshAccessToken, setAuthReady])

  return null
}

export default AuthInitializer
