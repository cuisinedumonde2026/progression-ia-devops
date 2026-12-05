import type { FormEvent } from 'react'
import type { TrackId } from '@/content/curriculum'
import { projects, useLatest, type Project, type ProjectStatus } from '@/features/tracking/api'
import { button, Card, dangerLink, Field, input, PageTitle, TRACK_LABELS } from '@/components/ui'
import { errorMessage } from '@/lib/errors'

const STATUSES: Record<ProjectStatus, string> = { todo: 'À faire', doing: 'En cours', done: 'Terminé' }

export default function ProjectsPage() {
  const { data: list = [] } = projects.useList()
  const save = projects.useSave()
  const remove = projects.useRemove()
  const latest = useLatest<Project>('projects')
  const update = (p: Project, changes: Partial<Project>) => save.mutate({ ...latest(p), ...changes })

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    save.mutate(
      {
        track: data.get('track') as TrackId,
        title: String(data.get('title')),
        description: String(data.get('description')) || null,
        repoUrl: String(data.get('repoUrl')) || null,
        status: 'todo',
        curriculumKey: null,
        updatedAt: '',
      },
      { onSuccess: () => form.reset() },
    )
  }

  return (
    <div className="space-y-4">
      <PageTitle subtitle="Chaque projet terminé et publié sur GitHub est une preuve pour les recruteurs.">Projets portfolio</PageTitle>
      <div className="grid gap-4 md:grid-cols-2">
        {list.map((p) => (
          <Card key={p.id} title={p.title} actions={<span className="text-xs text-slate-400">{TRACK_LABELS[p.track]}</span>}>
            {p.description && <p className="mb-3 text-sm text-slate-400">{p.description}</p>}
            <div className="grid gap-2 sm:grid-cols-2">
              <select value={p.status} onChange={(e) => update(p, { status: e.target.value as ProjectStatus })} className={input}>
                {Object.entries(STATUSES).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              <input
                defaultValue={p.repoUrl ?? ''}
                placeholder="Lien GitHub"
                type="url"
                className={`${input} invalid:border-rose-500`}
                onBlur={(e) => e.target.value !== (p.repoUrl ?? '') && e.target.checkValidity() && update(p, { repoUrl: e.target.value || null })}
              />
            </div>
            <div className="mt-3 flex justify-between text-sm">
              {p.repoUrl ? (
                <a href={p.repoUrl} target="_blank" rel="noreferrer" className="text-sky-400">
                  Voir le dépôt ↗
                </a>
              ) : (
                <span />
              )}
              <button className={dangerLink} onClick={() => remove.mutate(p.id)}>
                Supprimer
              </button>
            </div>
          </Card>
        ))}
      </div>
      {!list.length && <p className="text-sm text-slate-400">Ajoute les projets proposés dans chaque étape des parcours, ou crée le tien.</p>}
      <Card title="Projet personnel">
        <form onSubmit={submit} className="grid gap-3 md:grid-cols-3">
          <Field label="Titre">
            <input name="title" required maxLength={120} className={input} />
          </Field>
          <Field label="Voie">
            <select name="track" className={input}>
              <option value="ia">IA</option>
              <option value="devops">DevOps</option>
            </select>
          </Field>
          <Field label="Lien GitHub">
            <input name="repoUrl" type="url" className={input} />
          </Field>
          <div className="md:col-span-2">
            <Field label="Description">
              <input name="description" maxLength={2000} className={input} />
            </Field>
          </div>
          <div className="flex items-end">
            <button className={`${button} w-full`} disabled={save.isPending}>
              Ajouter
            </button>
          </div>
          {save.isError && <p className="text-sm text-rose-400 md:col-span-3">{errorMessage(save.error)}</p>}
        </form>
      </Card>
    </div>
  )
}
