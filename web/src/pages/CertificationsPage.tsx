import type { FormEvent } from 'react'
import { CERTIFICATIONS, TRACKS, type CertificationInfo } from '@/content/curriculum'
import { certifications, useAttempt, type Certification, type CertificationStatus } from '@/features/tracking/api'
import { formatDate, today } from '@/lib/dates'
import { button, Card, dangerLink, ghostButton, input, PageTitle, TRACK_LABELS } from '@/components/ui'

const STATUSES: Record<CertificationStatus, string> = { planned: 'Prévue', preparing: 'En préparation', passed: 'Obtenue', failed: 'À repasser' }

function CertificationCard({ info, cert }: { info: CertificationInfo; cert?: Certification }) {
  const save = certifications.useSave()
  const remove = certifications.useRemove()
  const attempt = useAttempt()
  const phase = TRACKS.flatMap((t) => t.phases).find((p) => p.certification === info.code)

  const addAttempt = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    attempt.mutate(
      { id: cert!.id, attempt: { date: String(data.get('date')), kind: data.get('kind') as 'mock' | 'official', score: Number(data.get('score')) } },
      { onSuccess: () => form.reset() },
    )
  }

  return (
    <Card
      title={
        <a href={info.url} target="_blank" rel="noreferrer">
          {info.name}
        </a>
      }
      actions={<span className="text-xs text-slate-400">{TRACK_LABELS[info.track]}</span>}
    >
      {phase && <p className="mb-3 text-xs text-slate-400">À la fin de l’étape « {phase.title} »</p>}
      {!cert ? (
        <button
          className={ghostButton}
          disabled={save.isPending}
          onClick={() => save.mutate({ code: info.code, status: 'planned', targetDate: null, notes: null, attempts: [] })}
        >
          Suivre cette certification
        </button>
      ) : (
        <>
          <div className="grid gap-2 sm:grid-cols-2">
            <select value={cert.status} onChange={(e) => save.mutate({ ...cert, status: e.target.value as CertificationStatus })} className={input}>
              {Object.entries(STATUSES).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={cert.targetDate ?? ''}
              onChange={(e) => save.mutate({ ...cert, targetDate: e.target.value || null })}
              className={input}
              aria-label="Date cible"
            />
          </div>
          {cert.attempts.length > 0 && (
            <ul className="mt-3 space-y-1 text-sm">
              {cert.attempts.map((a, index) => (
                <li key={index} className="flex justify-between">
                  <span>
                    {formatDate(a.date)} · {a.kind === 'mock' ? 'Examen blanc' : 'Examen officiel'} ·{' '}
                    <span className={a.score >= 70 ? 'text-emerald-400' : 'text-amber-400'}>{a.score} %</span>
                  </span>
                  <button className={dangerLink} disabled={attempt.isPending} onClick={() => attempt.mutate({ id: cert.id, index })}>
                    Supprimer
                  </button>
                </li>
              ))}
            </ul>
          )}
          <form onSubmit={addAttempt} className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <input name="date" type="date" required defaultValue={today()} className={input} aria-label="Date" />
            <select name="kind" className={input} aria-label="Type">
              <option value="mock">Blanc</option>
              <option value="official">Officiel</option>
            </select>
            <input name="score" type="number" required min={0} max={100} placeholder="Score %" className={input} />
            <button className={button} disabled={attempt.isPending}>
              Ajouter
            </button>
          </form>
          <button className={`${dangerLink} mt-3`} onClick={() => remove.mutate(cert.id)}>
            Ne plus suivre
          </button>
        </>
      )}
    </Card>
  )
}

export default function CertificationsPage() {
  const { data: list = [] } = certifications.useList()
  return (
    <div className="space-y-4">
      <PageTitle subtitle="Vise 80 % aux examens blancs avant de réserver l’examen officiel.">Certifications</PageTitle>
      <div className="grid gap-4 md:grid-cols-2">
        {CERTIFICATIONS.map((info) => (
          <CertificationCard key={info.code} info={info} cert={list.find((c) => c.code === info.code)} />
        ))}
      </div>
    </div>
  )
}
