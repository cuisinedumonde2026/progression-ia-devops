import { lazy, Suspense } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { queryClient } from '@/app/queryClient'
import { useAuthStore } from '@/features/auth/store'
import Layout from '@/components/Layout'
import LoginPage from '@/pages/LoginPage'

const DashboardPage = lazy(() => import('@/pages/DashboardPage'))
const TrackPage = lazy(() => import('@/pages/TrackPage'))
const JournalPage = lazy(() => import('@/pages/JournalPage'))
const ProjectsPage = lazy(() => import('@/pages/ProjectsPage'))
const CertificationsPage = lazy(() => import('@/pages/CertificationsPage'))
const ApplicationsPage = lazy(() => import('@/pages/ApplicationsPage'))
const ProfilePage = lazy(() => import('@/pages/ProfilePage'))

function AppRoutes() {
  const token = useAuthStore((s) => s.token)
  if (!token) return <LoginPage />

  return (
    <Layout>
      <Suspense fallback={<p className="text-slate-400">Chargement…</p>}>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/parcours/:track" element={<TrackPage />} />
          <Route path="/journal" element={<JournalPage />} />
          <Route path="/projets" element={<ProjectsPage />} />
          <Route path="/certifications" element={<CertificationsPage />} />
          <Route path="/candidatures" element={<ApplicationsPage />} />
          <Route path="/profil" element={<ProfilePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </Layout>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </QueryClientProvider>
  )
}
