import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { http } from '@/lib/http'
import type { TrackId } from '@/content/curriculum'

export interface StudySession {
  id: number
  date: string
  track: TrackId
  minutes: number
  itemId: string | null
  note: string | null
}

export type ProjectStatus = 'todo' | 'doing' | 'done'
export interface Project {
  id: number
  track: TrackId
  title: string
  description: string | null
  repoUrl: string | null
  status: ProjectStatus
  curriculumKey: string | null
  updatedAt: string
}

export type CertificationStatus = 'planned' | 'preparing' | 'passed' | 'failed'
export interface ExamAttempt {
  date: string
  kind: 'mock' | 'official'
  score: number
}
export interface Certification {
  id: number
  code: string
  status: CertificationStatus
  targetDate: string | null
  notes: string | null
  attempts: ExamAttempt[]
}

export type ApplicationStatus = 'to_send' | 'sent' | 'interview' | 'offer' | 'rejected'
export interface JobApplication {
  id: number
  company: string
  position: string
  track: TrackId | null
  status: ApplicationStatus
  appliedAt: string | null
  url: string | null
  notes: string | null
}

type WithId = { id: number }
type Body<T> = Omit<T, 'id'> & { id?: number }

const resource = <T extends WithId>(key: string, url: string) => ({
  useList: () => useQuery({ queryKey: [key], queryFn: () => http.get<T[]>(url).then((r) => r.data) }),
  useSave: () => {
    const qc = useQueryClient()
    return useMutation({
      // Edits are sent one after another, each merged onto the latest cached version.
      scope: { id: key },
      mutationFn: ({ id, ...body }: Body<T>) =>
        (id ? http.put<T>(`${url}/${id}`, body) : http.post<T>(url, body)).then((r) => r.data),
      onMutate: (body) => {
        if (body.id) qc.setQueryData<T[]>([key], (list = []) => list.map((x) => (x.id === body.id ? { ...x, ...body } : x)))
      },
      onSuccess: (saved) => qc.setQueryData<T[]>([key], (list = []) => upsert(list, saved)),
      onError: () => qc.invalidateQueries({ queryKey: [key] }),
    })
  },
  useRemove: () => {
    const qc = useQueryClient()
    return useMutation({
      mutationFn: (id: number) => http.delete(`${url}/${id}`).then(() => id),
      onSuccess: (id) => qc.setQueryData<T[]>([key], (list = []) => list.filter((x) => x.id !== id)),
    })
  },
})

const upsert = <T extends WithId>(list: T[], saved: T) =>
  list.some((x) => x.id === saved.id) ? list.map((x) => (x.id === saved.id ? saved : x)) : [saved, ...list]

export const sessions = resource<StudySession>('sessions', '/api/sessions')
export const projects = resource<Project>('projects', '/api/projects')
export const certifications = resource<Certification>('certifications', '/api/certifications')
export const applications = resource<JobApplication>('applications', '/api/applications')

export const useLatest = <T extends WithId>(key: string) => {
  const qc = useQueryClient()
  return (item: T) => qc.getQueryData<T[]>([key])?.find((x) => x.id === item.id) ?? item
}

export const useAttempt = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, attempt, index }: { id: number; attempt?: ExamAttempt; index?: number }) =>
      (attempt
        ? http.post<Certification>(`/api/certifications/${id}/attempts`, attempt)
        : http.delete<Certification>(`/api/certifications/${id}/attempts/${index}`)
      ).then((r) => r.data),
    onSuccess: (saved) => qc.setQueryData<Certification[]>(['certifications'], (list = []) => upsert(list, saved)),
  })
}

export const useProgress = () =>
  useQuery({
    queryKey: ['progress'],
    queryFn: () => http.get<{ itemId: string }[]>('/api/progress').then((r) => new Set(r.data.map((p) => p.itemId))),
  })

export const useToggleItem = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ itemId, done }: { itemId: string; done: boolean }) =>
      done ? http.put(`/api/progress/${itemId}`) : http.delete(`/api/progress/${itemId}`),
    onMutate: ({ itemId, done }) => {
      const previous = qc.getQueryData<Set<string>>(['progress'])
      const next = new Set(previous)
      if (done) next.add(itemId)
      else next.delete(itemId)
      qc.setQueryData(['progress'], next)
      return { previous }
    },
    onError: (_e, _v, context) => qc.setQueryData(['progress'], context?.previous),
  })
}
