export const today = () => toIsoDate(new Date())

export const toIsoDate = (d: Date) => d.toLocaleDateString('sv-SE')

export const startOfWeek = () => {
  const d = new Date()
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  return toIsoDate(d)
}

export const streak = (dates: Iterable<string>) => {
  const days = new Set(dates)
  const d = new Date()
  if (!days.has(toIsoDate(d))) d.setDate(d.getDate() - 1)
  let count = 0
  while (days.has(toIsoDate(d))) {
    count++
    d.setDate(d.getDate() - 1)
  }
  return count
}

export const formatMinutes = (minutes: number) => {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return h ? `${h} h${m ? ` ${String(m).padStart(2, '0')}` : ''}` : `${m} min`
}

export const formatDate = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
