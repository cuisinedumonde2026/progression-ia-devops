import { Link } from 'react-router-dom'
import { TRACKS, certificationInfo } from '@/content/curriculum'
import { useMe } from '@/features/auth/api'
import { certifications, sessions, useProgress } from '@/features/tracking/api'
import { nextItems, trackProgress, weekMinutes } from '@/features/tracking/stats'
import { formatDate, formatMinutes, streak, today } from '@/lib/dates'
import { Card, PageTitle, ProgressBar, TRACK_COLORS, TRACK_LABELS } from '@/components/ui'

export default function DashboardPage() {
  const { data: me } = useMe()
  const { data: done = new Set<string>() } = useProgress()
  const { data: sessionList = [] } = sessions.useList()
  const { data: certs = [] } = certifications.useList()

  const week = weekMinutes(sessionList)
  const goal = (me?.weeklyGoalHours ?? 15) * 60
  const days = streak(sessionList.map((s) => s.date))
  const upcoming = certs.filter((c) => c.status !== 'passed' && c.targetDate && c.targetDate >= today()).sort((a, b) => a.targetDate!.localeCompare(b.targetDate!))

  return (
    <div className="space-y-4">
      <PageTitle subtitle="Moitié du temps pour chaque voie, une étape après l’autre.">Bonjour{me?.displayName ? ` ${me.displayName}` : ''} 👋</PageTitle>

      <div className="grid gap-4 md:grid-cols-3">
        {TRACKS.map((t) => {
          const value = trackProgress(t, done)
          return (
            <Card key={t.id} title={<Link to={`/parcours/${t.id}`}>{t.title}</Link>}>
              <p className="mb-2 text-3xl font-bold">{Math.round(value * 100)} %</p>
              <ProgressBar value={value} color={TRACK_COLORS[t.id]} />
              <p className="mt-2 text-xs text-slate-400">Objectif : {t.job}</p>
            </Card>
          )
        })}
        <Card title="Cette semaine">
          <p className="mb-2 text-3xl font-bold">
            {formatMinutes(week.ia + week.devops)} <span className="text-base font-normal text-slate-400">/ {goal / 60} h</span>
          </p>
          <ProgressBar value={(week.ia + week.devops) / goal} />
          <p className="mt-2 text-xs text-slate-400">
            IA {formatMinutes(week.ia)} · DevOps {formatMinutes(week.devops)} · série : {days} jour{days > 1 ? 's' : ''}
          </p>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {nextItems(done).map(({ track, phase, items }) => (
          <Card key={track.id} title={`Prochaines étapes ${TRACK_LABELS[track.id]}`}>
            {phase ? (
              <>
                <p className="mb-2 text-sm text-slate-400">{phase.title}</p>
                <ul className="space-y-1 text-sm">
                  {items.map((i) => (
                    <li key={i.id}>• {i.title}</li>
                  ))}
                </ul>
                <Link to={`/parcours/${track.id}`} className="mt-3 inline-block text-sm text-sky-400">
                  Ouvrir le parcours →
                </Link>
              </>
            ) : (
              <p className="text-sm text-emerald-400">Parcours terminé, bravo !</p>
            )}
          </Card>
        ))}
      </div>

      <Card title="Certifications à venir" actions={<Link to="/certifications" className="text-sm text-sky-400">Tout voir</Link>}>
        {upcoming.length ? (
          <ul className="space-y-1 text-sm">
            {upcoming.map((c) => (
              <li key={c.id}>
                {formatDate(c.targetDate!)} : {certificationInfo(c.code)?.name ?? c.code}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-400">Aucune date fixée. Choisis une date cible pour ta prochaine certification.</p>
        )}
      </Card>
    </div>
  )
}
