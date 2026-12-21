import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ENTRIES, MEMBERS, TITLES } from './mock'
import { applyRating, applyReview, applyStatus } from './entryOps'
import type { Entry, Member, Status, Title } from './types'

/** O que as telas usam. Há duas implementações: mock (localStorage) e Supabase. */
export interface Store {
  mock: boolean
  loading: boolean
  error: string | null
  me: Member
  members: Member[]
  titles: Title[]
  entries: Entry[]
  setMe: (id: string) => void // só no mock
  setStatus: (titleId: string, status: Status | null) => void
  setRating: (titleId: string, season: number | null, rating: number | null) => void
  setReview: (titleId: string, review: string) => void
  reset: () => void // só no mock
  /** Guarda em memória títulos vindos do TMDB (busca, em alta) pra poder abrir o detalhe. */
  remember: (titles: Title[]) => void
}

export const StoreContext = createContext<Store | null>(null)

export function useStore() {
  const s = useContext(StoreContext)
  if (!s) throw new Error('useStore fora do provider')
  return s
}

// ---- Mock (sem Supabase configurado) ----
const KEY = 'assiste-mock-v1'
interface Persisted { me: string; entries: Entry[] }

const load = (): Persisted => {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* ignora */ }
  return { me: 'andrey', entries: ENTRIES }
}

const noop = () => {}

export function MockStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Persisted>(load)
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(state)) }, [state])

  const store = useMemo<Store>(() => {
    const edit = (fn: (entries: Entry[], me: string) => Entry[]) => setState((s) => ({ ...s, entries: fn(s.entries, s.me) }))
    return {
      mock: true,
      loading: false,
      error: null,
      me: MEMBERS.find((m) => m.id === state.me) ?? MEMBERS[0],
      members: MEMBERS,
      titles: TITLES,
      entries: state.entries,
      setMe: (id) => setState((s) => ({ ...s, me: id })),
      setStatus: (titleId, status) => edit((e, me) => applyStatus(e, me, titleId, status)),
      setRating: (titleId, season, rating) => edit((e, me) => applyRating(e, me, titleId, season, rating)),
      setReview: (titleId, review) => edit((e, me) => applyReview(e, me, titleId, review)),
      reset: () => setState({ me: state.me, entries: ENTRIES }),
      remember: noop,
    }
  }, [state])

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>
}
