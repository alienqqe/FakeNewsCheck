import Link from 'next/link'

type AuthFormMode = 'login' | 'register'

type AuthFormProps = {
  mode: AuthFormMode
  handleFormSubmit?: (event: React.FormEvent<HTMLFormElement>) => void
  error?: string
}

const inputClassName =
  'min-h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10'

const buttonClassName =
  'inline-flex min-h-11 w-full items-center justify-center rounded-md bg-zinc-950 px-4 text-sm font-medium text-white transition hover:bg-zinc-800'

const authFormContent = {
  login: {
    title: 'Log in',
    submitLabel: 'Log in',
    footerText: 'Need an account?',
    footerLinkLabel: 'Register',
    footerHref: '/register',
  },
  register: {
    title: 'Create account',
    submitLabel: 'Register',
    footerText: 'Already have an account?',
    footerLinkLabel: 'Log in',
    footerHref: '/login',
  },
}

const AuthForm = ({ mode, handleFormSubmit, error }: AuthFormProps) => {
  const content = authFormContent[mode]
  const isRegister = mode === 'register'

  return (
    <form
      className='min-w-0 rounded-md border border-zinc-200 bg-zinc-50 p-4'
      onSubmit={handleFormSubmit}
    >
      <div className='mb-4'>
        <h2 className='text-base font-semibold text-zinc-950'>
          {content.title}
        </h2>
      </div>

      {error && (
        <div className='mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700'>
          {error}
        </div>
      )}

      <div className='grid gap-3'>
        {isRegister && (
          <label className='block'>
            <span className='mb-1.5 block text-sm font-medium text-zinc-700'>
              Name
            </span>
            <input
              name='name'
              type='text'
              placeholder='Your name'
              required
              className={inputClassName}
            />
          </label>
        )}

        <label className='block'>
          <span className='mb-1.5 block text-sm font-medium text-zinc-700'>
            Email
          </span>
          <input
            name='email'
            type='email'
            placeholder='you@example.com'
            required
            className={inputClassName}
          />
        </label>

        <label className='block'>
          <span className='mb-1.5 block text-sm font-medium text-zinc-700'>
            Password
          </span>
          <input
            name='password'
            type='password'
            placeholder={isRegister ? 'Create password' : 'Password'}
            required
            minLength={8}
            className={inputClassName}
          />
        </label>
      </div>

      <div className='mt-4 grid gap-3'>
        <button type='submit' className={buttonClassName}>
          {content.submitLabel}
        </button>

        <p className='text-center text-sm text-zinc-600'>
          {content.footerText}{' '}
          <Link
            href={content.footerHref}
            className='font-medium text-zinc-950 underline-offset-4 transition hover:underline'
          >
            {content.footerLinkLabel}
          </Link>
        </p>
      </div>
    </form>
  )
}

export default AuthForm
