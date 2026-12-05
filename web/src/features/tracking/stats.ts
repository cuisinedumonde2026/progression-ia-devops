import { TRACKS, type TrackContent, type TrackId } from '@/content/curriculum'
import type { StudySession } from '@/features/tracking/api'
import { startOfWeek } from '@/lib/dates'

export const trackProgress = (track: TrackContent, done: Set<string>) => {
  const items = track.phases.flatMap((p) => p.items)
  return items.length ? items.filter((i) => done.has(i.id)).length / items.length : 0
}

export const phaseProgress = (items: { id: string }[], done: Set<string>) =>
  items.length ? items.filter((i) => done.has(i.id)).length / items.length : 0

export const nextItems = (done: Set<string>, count = 2) =>
  TRACKS.map((t) => {
    const phase = t.phases.find((p) => p.items.some((i) => !done.has(i.id)))
    return { track: t, phase, items: phase ? phase.items.filter((i) => !done.has(i.id)).slice(0, count) : [] }
  })

export const weekMinutes = (sessions: StudySession[]) => {
  const start = startOfWeek()
  const totals: Record<TrackId, number> = { ia: 0, devops: 0 }
  for (const s of sessions) if (s.date >= start) totals[s.track] += s.minutes
  return totals
}
