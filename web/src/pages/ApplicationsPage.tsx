import type { FormEvent } from 'react'
import type { TrackId } from '@/content/curriculum'
import { applications, type ApplicationStatus } from '@/features/tracking/api'
import { formatDate, today } from '@/lib/dates'
import { button, Card, dangerLink, Field, input, PageTitle, TRACK_LABELS } from '@/components/ui'
import { errorMessage } from '@/lib/errors'

const STATUSES: Record<ApplicationStatus, string> = {
  to_send: 'À envoyer',
  sent: 'Envoyée',
  interview: 'Entretien',
  offer: 'Offre',
  rejected: 'Refusée',
}

export default function ApplicationsPage() {
  const { data: list = [] } = applications.useList()
  const save = applications.useSave()
  const remove = applications.useRemove()
  const counts = list.reduce<Partial<Record<ApplicationStatus, number>>>((acc, a) => ({ ...acc, [a.status]: (acc[a.status] ?? 0) + 1 }), {})

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    save.mutate(
      {
        company: String(data.get('company')),
        position: String(data.get('position')),
        track: (String(data.get('track')) || null) as TrackId | null,
        status: data.get('status') as ApplicationStatus,
        appliedAt: String(data.get('appliedAt')) || null,
        url: String(data.get('url')) || null,
        notes: null,
      },
      { onSuccess: () => form.reset() },
    )
  }

  return (
    <div className="space-y-4">
      <PageTitle subtitle={Object.entries(STATUSES).map(([k, label]) => `${label} : ${counts[k as ApplicationStatus] ?? 0}`).join(' · ')}>
        Candidatures
      </PageTitle>
      <Card title="Nouvelle candidature">
        <form onSubmit={submit} className="grid gap-3 md:grid-cols-3">
          <Field label="Entreprise">
            <input name="company" required maxLength={150} className={input} />
          </Field>
          <Field label="Poste">
            <input name="position" required maxLength={150} className={input} />
          </Field>
          <Field label="Voie">
            <select name="track" className={input}>
              <option value="">—</option>
              <option value="ia">IA</option>
              <option value="devops">DevOps</option>
            </select>
          </Field>
          <Field label="Statut">
            <select name="status" className={input} defaultValue="sent">
              {Object.entries(STATUSES).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Date d’envoi">
            <input name="appliedAt" type="date" defaultValue={today()} className={input} />
          </Field>
          <Field label="Lien de l’offre">
            <input name="url" type="url" className={input} />
          </Field>
          <button className={`${button} md:col-start-3`} disabled={save.isPending}>
            Ajouter
          </button>
          {save.isError && <p className="text-sm text-rose-400 md:col-span-3">{errorMessage(save.error)}</p>}
        </form>
      </Card>
      <Card title="Suivi">
        {list.length ? (
          <ul className="divide-y divide-slate-800">
            {list.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                <div>
                  <p className="font-medium">
                    {a.url ? (
                      <a href={a.url} target="_blank" rel="noreferrer" className="text-sky-400">
                        {a.position}
                      </a>
                    ) : (
                      a.position
                    )}{' '}
                    · {a.company}
                  </p>
                  <p className="text-xs text-slate-400">
                    {a.track ? TRACK_LABELS[a.track] : 'Autre'}
                    {a.appliedAt && ` · ${formatDate(a.appliedAt)}`}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <select value={a.status} onChange={(e) => save.mutate({ ...a, status: e.target.value as ApplicationStatus })} className={`${input} w-36`}>
                    {Object.entries(STATUSES).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <button className={dangerLink} onClick={() => remove.mutate(a.id)}>
                    Supprimer
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-400">Aucune candidature. Commence à postuler dès que tu as 2 ou 3 projets terminés.</p>
        )}
      </Card>
    </div>
  )
}
