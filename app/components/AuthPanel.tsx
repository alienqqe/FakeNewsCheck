'use client'

import AuthForm from './AuthForm'
import { useAuthStore } from '../store/useAuthStore'

const AuthPanel = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)

  if (isAuthenticated) {
    return null
  }

  return (
    <section className='border-b border-zinc-200 bg-white px-6 py-6'>
      <div className='mx-auto grid w-full max-w-6xl gap-5 lg:grid-cols-2'>
        <AuthForm mode='login' />
        <AuthForm mode='register' />
      </div>
    </section>
  )
}

export default AuthPanel
