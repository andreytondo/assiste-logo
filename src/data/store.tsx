import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ENTRIES, MEMBERS, TITLES } from './mock'
import type { Entry, Member, Status, Title } from './types'

// Camada de dados MOCK (localStorage). A interface do hook é o que as telas usam;
// na integração real, só este arquivo muda (Supabase + TMDB).
const KEY = 'assiste-mock-v1'

interface Persisted { me: string; entries: Entry[] }

interface Store {
  me: Member
  members: Member[]
  titles: Title[]
  entries: Entry[]
  setMe: (id: string) => void
  setStatus: (titleId: string, status: Status | null) => void
  setRating: (titleId: string, season: number | null, rating: number | null) => void
  setReview: (titleId: string, review: string) => void
  reset: () => void
}

const Ctx = createContext<Store | null>(null)

const load = (): Persisted => {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* ignora */ }
  return { me: 'andrey', entries: ENTRIES }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Persisted>(load)
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(state)) }, [state])

  const update = useCallback((fn: (entries: Entry[], me: string) => Entry[]) => {
    setState((s) => ({ ...s, entries: fn(s.entries, s.me) }))
  }, [])

  const store = useMemo<Store>(() => {
    const upsert = (entries: Entry[], me: string, titleId: string, season: number | null, patch: Partial<Entry>): Entry[] => {
      const i = entries.findIndex((e) => e.userId === me && e.titleId === titleId && e.season === season)
      if (i >= 0) return entries.map((e, j) => (j === i ? { ...e, ...patch } : e))
      return [...entries, { userId: me, titleId, season, status: 'want', rating: null, suggestedBy: [], ...patch }]
    }
    const today = () => new Date().toISOString().slice(0, 10)
    return {
      me: MEMBERS.find((m) => m.id === state.me) ?? MEMBERS[0],
      members: MEMBERS,
      titles: TITLES,
      entries: state.entries,
      setMe: (id) => setState((s) => ({ ...s, me: id })),
      setStatus: (titleId, status) =>
        update((entries, me) =>
          status === null
            ? entries.filter((e) => !(e.userId === me && e.titleId === titleId && e.season === null))
            : upsert(entries, me, titleId, null, { status, date: status === 'watched' ? today() : undefined }),
        ),
      setRating: (titleId, season, rating) =>
        update((entries, me) => {
          const patch: Partial<Entry> = { rating }
          if (season !== null) patch.status = 'watched'
          const cur = entries.find((e) => e.userId === me && e.titleId === titleId && e.season === season)
          // avaliar o título inteiro implica "assistido"
          if (season === null && rating !== null && cur?.status !== 'watched') {
            patch.status = 'watched'
            patch.date = today()
          }
          if (season !== null && rating === null) {
            return entries.filter((e) => !(e.userId === me && e.titleId === titleId && e.season === season))
          }
          return upsert(entries, me, titleId, season, patch)
        }),
      setReview: (titleId, review) => update((entries, me) => upsert(entries, me, titleId, null, { review })),
      reset: () => setState({ me: state.me, entries: ENTRIES }),
    }
  }, [state, update])

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>
}

export function useStore() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore fora do StoreProvider')
  return s
}
