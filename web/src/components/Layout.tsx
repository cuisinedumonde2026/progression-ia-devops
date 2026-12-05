import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'

const LINKS = [
  { to: '/', label: 'Accueil', short: 'Accueil' },
  { to: '/parcours/ia', label: 'Parcours IA', short: 'IA' },
  { to: '/parcours/devops', label: 'Parcours DevOps', short: 'DevOps' },
  { to: '/journal', label: 'Journal', short: 'Journal' },
  { to: '/projets', label: 'Projets', short: 'Projets' },
  { to: '/certifications', label: 'Certifications', short: 'Certifs' },
  { to: '/candidatures', label: 'Candidatures', short: 'Emploi' },
]

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-1.5 text-sm ${isActive ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'}`

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <header className="sticky top-0 z-10 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <NavLink to="/" className="font-bold">
            Progression <span className="text-violet-400">IA</span> & <span className="text-emerald-400">DevOps</span>
          </NavLink>
          <nav className="hidden gap-1 md:flex">
            {LINKS.slice(1).map((l) => (
              <NavLink key={l.to} to={l.to} className={linkClass}>
                {l.label}
              </NavLink>
            ))}
          </nav>
          <NavLink to="/profil" className={linkClass}>
            Profil
          </NavLink>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-7 border-t border-slate-800 bg-slate-950 md:hidden">
        {LINKS.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.to === '/'}
            className={({ isActive }) => `py-3 text-center text-[11px] ${isActive ? 'text-sky-400' : 'text-slate-400'}`}
          >
            {l.short}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
