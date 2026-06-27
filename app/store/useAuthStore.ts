'use client'

import { create } from 'zustand'
import { UserType } from '../types/UserType'

type AuthState = {
  user: UserType | null
  token: string | null
  isAuthenticated: boolean
  isAuthReady: boolean

  setAuthState: (user: UserType, token: string) => void
  setAuthReady: () => void
  clearAuth: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isAuthReady: false,
  setAuthState: (user, token) => {
    localStorage.setItem('accessToken', token)

    set({ user, token, isAuthenticated: true })
  },
  setAuthReady: () => set({ isAuthReady: true }),
  clearAuth: () => {
    localStorage.removeItem('accessToken')

    set({ user: null, token: null, isAuthenticated: false })
  },
}))
