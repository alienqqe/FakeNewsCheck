'use client'

const AuthLoadingState = () => {
  return (
    <div className='flex min-h-[360px] w-full items-center justify-center px-4'>
      <div className='w-full max-w-md rounded-md border border-zinc-200 bg-white p-6 text-center shadow-sm'>
        <div className='mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-zinc-200 border-t-zinc-950' />
        <h2 className='text-lg font-semibold text-zinc-950'>
          Waking up the backend
        </h2>
        <p className='mt-2 text-sm leading-6 text-zinc-600'>
          This can take a little while after the app has been inactive.
        </p>
      </div>
    </div>
  )
}

export default AuthLoadingState
