import { useMutation } from '@tanstack/react-query'
import { ApiResult } from '../types/ApiResult'
import { AuthResponse } from '../types/AuthResponse'
import { useAuthStore } from '../store/useAuthStore'

async function parseResponse<T>(response: Response): Promise<T> {
  const text = await response.text()

  if (!text) {
    return undefined as T
  }

  return JSON.parse(text) as T
}

async function parseError(response: Response) {
  const errorText = await response.text()

  if (!errorText) {
    return 'Session expired. Please log in again.'
  }

  try {
    const errorJson = JSON.parse(errorText) as {
      message?: string
      title?: string
      errors?: Record<string, string[]>
    }

    if (errorJson.message) {
      return errorJson.message
    }

    if (errorJson.errors) {
      return Object.values(errorJson.errors).flat().join(' ')
    }

    return errorJson.title || errorText
  } catch {
    return errorText
  }
}

export function useRefreshTokenMutation() {
  const setAuthState = useAuthStore((state) => state.setAuthState)
  const clearAuth = useAuthStore((state) => state.clearAuth)

  return useMutation({
    mutationKey: ['auth', 'refresh'],
    mutationFn: async (): Promise<ApiResult<AuthResponse>> => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/refresh`,
          {
            method: 'POST',
            credentials: 'include',
          },
        )

        if (!response.ok) {
          clearAuth()

          return {
            ok: false,
            error: await parseError(response),
          }
        }

        const data = await parseResponse<AuthResponse>(response)
        setAuthState(data.user, data.accessToken)

        return {
          ok: true,
          data,
        }
      } catch {
        clearAuth()

        return {
          ok: false,
          error: 'Could not refresh your session.',
        }
      }
    },
  })
}
