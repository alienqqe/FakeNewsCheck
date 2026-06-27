'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import AuthForm from '../components/AuthForm'
import { useAuthStore } from '../store/useAuthStore'
import { AuthResponse } from '../types/AuthResponse'
import { requestApi } from '../utils/requestApi'

export default function RegisterPage() {
  const router = useRouter()
  const setAuthState = useAuthStore((state) => state.setAuthState)
  const [error, setError] = useState('')

  const handleRegisterSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')

    const formData = new FormData(e.currentTarget)

    const email = String(formData.get('email') ?? '')
    const password = String(formData.get('password') ?? '')
    const name = String(formData.get('name') ?? '')

    const result = await requestApi<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        email,
        password,
        name,
      }),
    })

    if (!result.ok) {
      setError(result.error)
      return
    }

    setAuthState(result.data.user, result.data.accessToken)
    router.push('/')
  }

  return (
    <main className='flex min-h-screen items-center justify-center bg-zinc-50 px-6 py-12 text-zinc-950'>
      <div className='w-full max-w-2xl'>
        <AuthForm
          mode='register'
          error={error}
          handleFormSubmit={handleRegisterSubmit}
        />
      </div>
    </main>
  )
}
