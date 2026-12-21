import type { Entry, Member, Title } from './types'

export const fmt = (n: number) => String(Math.round(n * 100) / 100).replace('.', ',')

export const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export const findEntry = (entries: Entry[], userId: string, titleId: string, season: number | null = null) =>
  entries.find((e) => e.userId === userId && e.titleId === titleId && e.season === season)

export const ratingsFor = (entries: Entry[], titleId: string, season: number | null = null) =>
  entries.filter((e) => e.titleId === titleId && e.season === season && e.rating != null) as (Entry & { rating: number })[]

export function average(entries: Entry[], titleId: string, season: number | null = null): number | null {
  const r = ratingsFor(entries, titleId, season)
  return r.length ? r.reduce((s, e) => s + e.rating, 0) / r.length : null
}

/** Maior diferença entre duas notas do grupo (precisa de 2+ notas). */
export function spread(entries: Entry[], titleId: string): number | null {
  const r = ratingsFor(entries, titleId).map((e) => e.rating)
  return r.length >= 2 ? Math.max(...r) - Math.min(...r) : null
}

export const titleMap = (titles: Title[]) => new Map(titles.map((t) => [t.id, t]))

export const memberName = (members: Member[], id: string) => members.find((m) => m.id === id)?.name ?? '?'
