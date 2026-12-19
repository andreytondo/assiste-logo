import type { Entry, Status } from './types'

// Operações puras sobre a lista de entradas (compartilhadas pelo mock e pelo Supabase).
const today = () => new Date().toISOString().slice(0, 10)
const same = (me: string, titleId: string, season: number | null) => (e: Entry) =>
  e.userId === me && e.titleId === titleId && e.season === season

function upsert(entries: Entry[], me: string, titleId: string, season: number | null, patch: Partial<Entry>): Entry[] {
  const i = entries.findIndex(same(me, titleId, season))
  if (i >= 0) return entries.map((e, j) => (j === i ? { ...e, ...patch } : e))
  return [...entries, { userId: me, titleId, season, status: 'want', rating: null, suggestedBy: [], ...patch }]
}

export function applyStatus(entries: Entry[], me: string, titleId: string, status: Status | null): Entry[] {
  if (status === null) return entries.filter((e) => !same(me, titleId, null)(e))
  return upsert(entries, me, titleId, null, { status, date: status === 'watched' ? today() : undefined })
}

export function applyRating(entries: Entry[], me: string, titleId: string, season: number | null, rating: number | null): Entry[] {
  if (season !== null && rating === null) return entries.filter((e) => !same(me, titleId, season)(e))
  const patch: Partial<Entry> = { rating }
  if (season !== null) patch.status = 'watched'
  const cur = entries.find(same(me, titleId, season))
  // avaliar o título inteiro implica "assistido"
  if (season === null && rating !== null && cur?.status !== 'watched') {
    patch.status = 'watched'
    patch.date = today()
  }
  return upsert(entries, me, titleId, season, patch)
}

export const applyReview = (entries: Entry[], me: string, titleId: string, review: string): Entry[] =>
  upsert(entries, me, titleId, null, { review })
