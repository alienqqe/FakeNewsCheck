import { ApiResult } from '../types/ApiResult'
import { AuthResponse } from '../types/AuthResponse'
import { useAuthStore } from '../store/useAuthStore'

type RefreshAccessToken = () => Promise<ApiResult<AuthResponse>>

// endpoints that shouldnt trigger token refresh, so we dont end up in the loop
const authPaths = new Set([
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/refresh',
  '/api/auth/logout',
])

async function parseResponse<T>(response: Response): Promise<T> {
  if (response.status === 204) {
    return undefined as T
  }

  const text = await response.text()

  if (!text) {
    return undefined as T
  }

  return JSON.parse(text) as T
}

async function parseError(response: Response) {
  const errorText = await response.text()

  if (!errorText) {
    return { error: `Request failed with status ${response.status}` }
  }

  try {
    const errorJson = JSON.parse(errorText) as {
      message?: string
      code?: string
      title?: string
      errors?: Record<string, string[]>
    }

    if (errorJson.message) {
      return { error: errorJson.message, code: errorJson.code }
    }

    if (errorJson.errors) {
      return { error: Object.values(errorJson.errors).flat().join(' ') }
    }

    return { error: errorJson.title || errorText }
  } catch {
    return { error: errorText }
  }
}

async function fetchApi(
  path: string,
  options?: RequestInit,
  accessToken?: string | null,
) {
  return fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...options?.headers,
    },
  })
}

export async function requestApi<T>(
  path: string,
  options?: RequestInit,
  refreshAccessToken?: RefreshAccessToken,
): Promise<ApiResult<T>> {
  try {
    const accessToken = useAuthStore.getState().token
    let response = await fetchApi(path, options, accessToken)

    if (response.status === 401 && !authPaths.has(path) && refreshAccessToken) {
      const refreshResult = await refreshAccessToken()

      if (!refreshResult.ok) {
        useAuthStore.getState().clearAuth()

        return refreshResult
      }

      response = await fetchApi(path, options, refreshResult.data.accessToken)
    }

    if (!response.ok) {
      return {
        ok: false,
        ...(await parseError(response)),
      }
    }

    const data = await parseResponse<T>(response)

    return {
      ok: true,
      data,
    }
  } catch {
    return {
      ok: false,
      error: 'Could not connect to the server.',
    }
  }
}
