'use client'

import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ApiResult } from '../types/ApiResult'
import { requestApi } from '../utils/requestApi'

type ModelStatus = {
  ready: boolean
  state: 'ready' | 'starting' | 'checking' | 'unavailable'
}

export type ModelNotice = 'waiting' | 'checking' | 'ready' | 'timeout' | 'unavailable' | null

const MAX_WAIT_MS = 5 * 60 * 1000

export function useModelReadiness() {
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [expired, setExpired] = useState(false)
  const [isStarting, setIsStarting] = useState(false)

  const query = useQuery({
    queryKey: ['model-readiness', startedAt],
    queryFn: ({ signal }) => requestApi<ModelStatus>('/api/model/status', {
      method: 'GET',
      cache: 'no-store',
      signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
    }),
    enabled: startedAt !== null && !expired,
    retry: false,
    staleTime: 0,
    gcTime: 60000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchInterval: (query) => {
      const result = query.state.data

      if (result?.ok && (result.data.ready || result.data.state === 'unavailable')) {
        return false
      }

      return 10000
    },
  })

  const ready = query.data?.ok === true && query.data.data.ready
  const unavailable = query.data?.ok === true && query.data.data.state === 'unavailable'

  useEffect(() => {
    if (startedAt === null || ready || unavailable) return

    const timer = setTimeout(() => setExpired(true), Math.max(0, MAX_WAIT_MS - (Date.now() - startedAt)))
    return () => clearTimeout(timer)
  }, [startedAt, ready, unavailable])

  const resetReadiness = () => {
    setStartedAt(null)
    setExpired(false)
    setIsStarting(false)
  }

  const handleModelError = (result: Extract<ApiResult<unknown>, { ok: false }>) => {
    if (result.code !== 'MODEL_STARTING' && result.code !== 'MODEL_UNAVAILABLE') {
      return
    }

    setExpired(false)
    setIsStarting(result.code === 'MODEL_STARTING')
    setStartedAt(Date.now())
  }

  let notice: ModelNotice = null
  if (startedAt !== null) {
    notice = ready ? 'ready' : unavailable ? 'unavailable' : expired ? 'timeout' : isStarting ? 'waiting' : 'checking'
  }

  return { notice, resetReadiness, handleModelError }
}
