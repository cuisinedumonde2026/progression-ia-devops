import { useState, type FormEvent } from 'react'
import { ALL_ITEMS, type TrackId } from '@/content/curriculum'
import { sessions } from '@/features/tracking/api'
import { weekMinutes } from '@/features/tracking/stats'
import { formatDate, formatMinutes, today } from '@/lib/dates'
import { button, Card, dangerLink, Field, input, PageTitle, TRACK_LABELS } from '@/components/ui'
import { errorMessage } from '@/lib/errors'

export default function JournalPage() {
  const { data: list = [] } = sessions.useList()
  const save = sessions.useSave()
  const remove = sessions.useRemove()
  const [track, setTrack] = useState<TrackId>('ia')
  const week = weekMinutes(list)

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    save.mutate(
      {
        date: String(data.get('date')),
        track,
        minutes: Number(data.get('minutes')),
        itemId: String(data.get('itemId')) || null,
        note: String(data.get('note')) || null,
      },
      { onSuccess: () => form.reset() },
    )
  }

  return (
    <div className="space-y-4">
      <PageTitle subtitle={`Cette semaine : IA ${formatMinutes(week.ia)} · DevOps ${formatMinutes(week.devops)}`}>Journal d’apprentissage</PageTitle>
      <Card title="Nouvelle session">
        <form onSubmit={submit} className="grid gap-3 md:grid-cols-4">
          <Field label="Date">
            <input name="date" type="date" required defaultValue={today()} max={today()} className={input} />
          </Field>
          <Field label="Voie">
            <select value={track} onChange={(e) => setTrack(e.target.value as TrackId)} className={input}>
              <option value="ia">IA</option>
              <option value="devops">DevOps</option>
            </select>
          </Field>
          <Field label="Durée (minutes)">
            <input name="minutes" type="number" required min={5} max={720} step={5} defaultValue={60} className={input} />
          </Field>
          <Field label="Notion travaillée">
            <select name="itemId" className={input} defaultValue="">
              <option value="">—</option>
              {ALL_ITEMS.filter((i) => i.track === track).map((i) => (
                <option key={i.id} value={i.id}>
                  {i.title}
                </option>
              ))}
            </select>
          </Field>
          <div className="md:col-span-3">
            <Field label="Notes (ce que j’ai appris, difficultés)">
              <input name="note" maxLength={2000} className={input} />
            </Field>
          </div>
          <div className="flex items-end">
            <button className={`${button} w-full`} disabled={save.isPending}>
              Enregistrer
            </button>
          </div>
          {save.isError && <p className="text-sm text-rose-400 md:col-span-4">{errorMessage(save.error)}</p>}
        </form>
      </Card>
      <Card title="Historique">
        {list.length ? (
          <ul className="divide-y divide-slate-800">
            {list.map((s) => (
              <li key={s.id} className="flex items-start justify-between gap-3 py-2 text-sm">
                <div>
                  <p>
                    <span className="text-slate-400">{formatDate(s.date)}</span> · {TRACK_LABELS[s.track]} · {formatMinutes(s.minutes)}
                  </p>
                  {s.itemId && <p className="text-slate-400">{ALL_ITEMS.find((i) => i.id === s.itemId)?.title}</p>}
                  {s.note && <p className="text-slate-300">{s.note}</p>}
                </div>
                <button className={dangerLink} onClick={() => remove.mutate(s.id)}>
                  Supprimer
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-400">Aucune session pour l’instant.</p>
        )}
      </Card>
    </div>
  )
}
