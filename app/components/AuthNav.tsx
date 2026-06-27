'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useAuthStore } from '../store/useAuthStore'
import { requestApi } from '../utils/requestApi'

const AuthNav = () => {
  const router = useRouter()
  const pathname = usePathname()
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const user = useAuthStore((state) => state.user)
  const clearAuth = useAuthStore((state) => state.clearAuth)
  const navigationLink =
    pathname === '/history'
      ? { href: '/', label: 'Check' }
      : { href: '/history', label: 'History' }

  const handleLogout = async () => {
    const shouldLogout = window.confirm('Are you sure you want to log out?')

    if (!shouldLogout) {
      return
    }

    await requestApi('/api/auth/logout', {
      method: 'POST',
    })

    clearAuth()
    router.push('/login')
  }

  if (isAuthenticated) {
    return (
      <nav className='flex flex-wrap items-center gap-2'>
        <span className='rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm font-medium text-zinc-700'>
          {user?.name}
        </span>

        <Link href={navigationLink.href}>
          <span className='block rounded-md px-3 py-2 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-950'>
            {navigationLink.label}
          </span>
        </Link>

        <button
          type='button'
          onClick={handleLogout}
          className='rounded-md bg-zinc-950 px-3 py-2 text-sm font-medium text-white transition hover:bg-zinc-800'
        >
          Log out
        </button>
      </nav>
    )
  }

  return (
    <nav className='flex items-center gap-2'>
      <Link
        href='/login'
        className='rounded-md px-3 py-2 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-950'
      >
        Log in
      </Link>
      <Link
        href='/register'
        className='rounded-md bg-zinc-950 px-3 py-2 text-sm font-medium text-white transition hover:bg-zinc-800'
      >
        Register
      </Link>
    </nav>
  )
}

export default AuthNav
