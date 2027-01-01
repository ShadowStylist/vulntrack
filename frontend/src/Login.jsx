import { useState } from 'react'
import { api, jsonBody } from './api.js'
import { Backdrop, FIELD, Logo, PRIMARY, SECONDARY } from './ui.jsx'

export default function Login({ isNew, onLogin }) {
  const [error, setError] = useState('')
  async function submit(e) {
    e.preventDefault()
    const form = Object.fromEntries(new FormData(e.target))
    try {
      onLogin(await api(isNew ? '/signup' : '/login', null, jsonBody('POST', form)))
    } catch (err) {
      setError(err.message)
    }
  }
  return (
    <Backdrop>
      <main className="mx-auto max-w-md px-4 pt-20 pb-10">
        <a href="#" className="mx-auto mb-8 block w-fit"><Logo /></a>
        <form onSubmit={submit} className="panel flex flex-col gap-4 p-8 shadow-[0_0_80px_rgb(20_150_135/0.35)]">
          <h1 className="text-2xl font-medium text-white">{isNew ? 'Create your account' : 'Welcome back'}</h1>
          <label className="flex flex-col gap-1 text-sm">Username
            <input name="username" autoComplete="username" required className={FIELD} />
            {isNew && <span className="text-slate-400">Your name or email, at least 3 characters</span>}
          </label>
          <label className="flex flex-col gap-1 text-sm">Password
            <input name="password" type="password" autoComplete={isNew ? 'new-password' : 'current-password'}
              minLength={isNew ? 8 : undefined} required className={FIELD} />
            {isNew && <span className="text-slate-400">At least 8 characters</span>}
          </label>
          {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
          <button className={PRIMARY}>{isNew ? 'Create account' : 'Sign in'}</button>
          <a href={isNew ? '#signin' : '#signup'} className={SECONDARY}>
            {isNew ? 'I already have an account' : 'New user? Create account'}
          </a>
        </form>
      </main>
    </Backdrop>
  )
}
