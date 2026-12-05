import type { FormEvent } from 'react'
import { useChangePassword, useLogout, useMe, useUpdateProfile } from '@/features/auth/api'
import { button, Card, Field, ghostButton, input, PageTitle } from '@/components/ui'
import { errorMessage } from '@/lib/errors'

export default function ProfilePage() {
  const { data: me } = useMe()
  const update = useUpdateProfile()
  const password = useChangePassword()
  const logout = useLogout()

  const saveProfile = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    update.mutate({ displayName: String(data.get('displayName')) || null, weeklyGoalHours: Number(data.get('weeklyGoalHours')) })
  }

  const savePassword = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    password.mutate(
      { currentPassword: String(data.get('currentPassword')), newPassword: String(data.get('newPassword')) },
      { onSuccess: () => form.reset() },
    )
  }

  if (!me) return null

  return (
    <div className="space-y-4">
      <PageTitle subtitle={me.email}>Profil</PageTitle>
      <Card title="Objectif">
        <form onSubmit={saveProfile} className="grid gap-3 md:grid-cols-3">
          <Field label="Prénom">
            <input name="displayName" defaultValue={me.displayName ?? ''} maxLength={60} className={input} />
          </Field>
          <Field label="Heures par semaine">
            <input name="weeklyGoalHours" type="number" required min={1} max={80} defaultValue={me.weeklyGoalHours} className={input} />
          </Field>
          <div className="flex items-end gap-3">
            <button className={button} disabled={update.isPending}>
              Enregistrer
            </button>
            {update.isSuccess && <span className="text-sm text-emerald-400">Enregistré</span>}
          </div>
          {update.isError && <p className="text-sm text-rose-400 md:col-span-3">{errorMessage(update.error)}</p>}
        </form>
      </Card>
      <Card title="Mot de passe">
        <form onSubmit={savePassword} className="grid gap-3 md:grid-cols-3">
          <Field label="Actuel">
            <input name="currentPassword" type="password" required autoComplete="current-password" className={input} />
          </Field>
          <Field label="Nouveau (8 caractères min.)">
            <input name="newPassword" type="password" required minLength={8} autoComplete="new-password" className={input} />
          </Field>
          <div className="flex items-end gap-3">
            <button className={button} disabled={password.isPending}>
              Changer
            </button>
            {password.isSuccess && <span className="text-sm text-emerald-400">Modifié</span>}
          </div>
          {password.isError && <p className="text-sm text-rose-400 md:col-span-3">{errorMessage(password.error)}</p>}
        </form>
      </Card>
      <button className={ghostButton} onClick={logout}>
        Se déconnecter
      </button>
    </div>
  )
}
