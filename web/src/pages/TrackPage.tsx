import { Navigate, useParams } from 'react-router-dom'
import { TRACKS, certificationInfo } from '@/content/curriculum'
import { projects, useProgress, useToggleItem } from '@/features/tracking/api'
import { phaseProgress, trackProgress } from '@/features/tracking/stats'
import { Card, ghostButton, PageTitle, ProgressBar, TRACK_COLORS } from '@/components/ui'

export default function TrackPage() {
  const { track: trackId } = useParams()
  const track = TRACKS.find((t) => t.id === trackId)
  const { data: done = new Set<string>() } = useProgress()
  const toggle = useToggleItem()
  const { data: projectList = [] } = projects.useList()
  const saveProject = projects.useSave()

  if (!track) return <Navigate to="/" replace />
  const total = track.phases.reduce((sum, p) => sum + p.weeks, 0)

  return (
    <div className="space-y-4">
      <PageTitle subtitle={`${track.phases.length} étapes · environ ${total} semaines à mi-temps · objectif ${track.job}`}>{track.title}</PageTitle>
      <ProgressBar value={trackProgress(track, done)} color={TRACK_COLORS[track.id]} />

      {track.phases.map((phase, index) => {
        const project = projectList.find((p) => p.curriculumKey === phase.project.key)
        const cert = phase.certification ? certificationInfo(phase.certification) : undefined
        const value = phaseProgress(phase.items, done)
        return (
          <Card
            key={phase.id}
            title={
              <>
                Étape {index + 1} · {phase.title} <span className="text-sm font-normal text-slate-400">({phase.weeks} sem.)</span>
              </>
            }
            actions={<span className="text-sm text-slate-400">{Math.round(value * 100)} %</span>}
          >
            <p className="mb-3 text-sm text-slate-400">{phase.goal}</p>
            <ul className="space-y-2">
              {phase.items.map((item) => (
                <li key={item.id} className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    className="mt-1 h-4 w-4 accent-sky-500"
                    checked={done.has(item.id)}
                    onChange={(e) => toggle.mutate({ itemId: item.id, done: e.target.checked })}
                    aria-label={item.title}
                  />
                  <span className={`text-sm ${done.has(item.id) ? 'text-slate-500 line-through' : ''}`}>
                    {item.title}
                    {item.url && (
                      <a href={item.url} target="_blank" rel="noreferrer" className="ml-2 text-sky-400 no-underline">
                        ressource ↗
                      </a>
                    )}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 rounded-lg bg-slate-950/60 p-3 text-sm">
              <p className="font-medium">Projet portfolio : {phase.project.title}</p>
              <p className="text-slate-400">{phase.project.description}</p>
              {project ? (
                <p className="mt-2 text-emerald-400">Dans tes projets ({project.status === 'done' ? 'terminé' : project.status === 'doing' ? 'en cours' : 'à faire'})</p>
              ) : (
                <button
                  className={`${ghostButton} mt-2`}
                  disabled={saveProject.isPending}
                  onClick={() =>
                    saveProject.mutate({
                      track: track.id,
                      title: phase.project.title,
                      description: phase.project.description,
                      repoUrl: null,
                      status: 'todo',
                      curriculumKey: phase.project.key,
                      updatedAt: '',
                    })
                  }
                >
                  Ajouter à mes projets
                </button>
              )}
            </div>
            {cert && (
              <p className="mt-3 text-sm">
                🎓 Certification visée à la fin de l’étape :{' '}
                <a href={cert.url} target="_blank" rel="noreferrer" className="text-sky-400">
                  {cert.name}
                </a>
              </p>
            )}
          </Card>
        )
      })}
    </div>
  )
}
