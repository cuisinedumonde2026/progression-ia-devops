import { useState, type FormEvent } from 'react'
import { useLogin, useRegister } from '@/features/auth/api'
import { button, Field, input } from '@/components/ui'
import { errorMessage } from '@/lib/errors'

export default function LoginPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const login = useLogin()
  const register = useRegister()
  const mutation = mode === 'login' ? login : register

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    mutation.mutate({
      email: String(form.get('email')),
      password: String(form.get('password')),
      displayName: String(form.get('displayName') ?? '') || undefined,
    })
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-6">
        <div>
          <h1 className="text-xl font-bold">
            Progression <span className="text-violet-400">IA</span> & <span className="text-emerald-400">DevOps</span>
          </h1>
          <p className="text-sm text-slate-400">Apprendre, suivre ses heures, décrocher ses certifications et un emploi.</p>
        </div>
        {mode === 'register' && (
          <Field label="Prénom">
            <input name="displayName" className={input} maxLength={60} />
          </Field>
        )}
        <Field label="Email">
          <input name="email" type="email" required autoComplete="email" className={input} />
        </Field>
        <Field label="Mot de passe">
          <input
            name="password"
            type="password"
            required
            minLength={mode === 'register' ? 8 : undefined}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            className={input}
          />
        </Field>
        {mutation.isError && (
          <p className="text-sm text-rose-400">
            {mode === 'login' && (mutation.error as { response?: { status?: number } }).response?.status === 401
              ? 'Email ou mot de passe incorrect.'
              : errorMessage(mutation.error)}
          </p>
        )}
        <button className={`${button} w-full`} disabled={mutation.isPending}>
          {mode === 'login' ? 'Se connecter' : 'Créer mon compte'}
        </button>
        <button type="button" className="w-full text-sm text-sky-400" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
          {mode === 'login' ? 'Pas encore de compte ? Inscription' : 'Déjà inscrit ? Connexion'}
        </button>
      </form>
    </div>
  )
}
