import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../auth/AuthProvider'
import { applyRating, applyReview, applyStatus } from './entryOps'
import { StoreContext, type Store } from './store'
import type { Entry, Member, Status, Title } from './types'

const COLORS = ['#40bcf4', '#ff8000', '#00e054', '#c678dd', '#e5c07b', '#e06c75']
const RATING_DEBOUNCE = 500

const keyOf = (titleId: string, season: number | null) => `${titleId}|${season ?? 'x'}`
const parseId = (titleId: string) => {
  const i = titleId.indexOf('-')
  return { type: titleId.slice(0, i) as 'movie' | 'tv', tmdbId: Number(titleId.slice(i + 1)) }
}

/* eslint-disable @typescript-eslint/no-explicit-any */
const rowToEntry = (r: any): Entry => ({
  userId: r.user_id,
  titleId: `${r.media_type}-${r.tmdb_id}`,
  season: r.season_number,
  status: r.status,
  rating: r.rating == null ? null : Number(r.rating),
  review: r.review ?? undefined,
  suggestedBy: r.suggested_by ?? [],
  date: r.watched_at ?? undefined,
})

const rowToTitle = (r: any): Title => ({
  id: `${r.media_type}-${r.tmdb_id}`,
  tmdbId: r.tmdb_id,
  type: r.media_type,
  title: r.title,
  year: r.year ?? 0,
  genres: r.genres ?? [],
  overview: r.overview ?? undefined,
  posterPath: r.poster_path ?? undefined,
  backdropPath: r.backdrop_path ?? undefined,
  seasons: r.seasons ?? undefined,
})

export function SupabaseStoreProvider({ children }: { children: ReactNode }) {
  const sb = supabase!
  const { session, group } = useAuth()
  const myId = session!.user.id

  const [entries, setEntriesState] = useState<Entry[]>([])
  const [dbTitles, setDbTitles] = useState<Title[]>([])
  const [remembered, setRemembered] = useState<Title[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const entriesRef = useRef<Entry[]>([])
  const ids = useRef(new Map<string, string>()) // chave da minha entrada → id no banco
  const ensured = useRef(new Set<string>()) // títulos já garantidos na tabela titles
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>())
  const queues = useRef(new Map<string, Promise<void>>())
  const busy = useRef(new Set<string>()) // chaves com escrita pendente/em andamento
  const catalog = useRef(new Map<string, Title>())

  const members = useMemo<Member[]>(
    () => [...(group?.members ?? [])].sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id)).map((p, i) => ({ id: p.id, name: p.name, color: COLORS[i % COLORS.length] })),
    [group],
  )

  const titles = useMemo(() => {
    const map = new Map<string, Title>()
    dbTitles.forEach((t) => map.set(t.id, t))
    remembered.forEach((t) => map.set(t.id, t)) // dado fresco do TMDB vence o salvo
    catalog.current = map
    return [...map.values()]
  }, [dbTitles, remembered])

  const setEntries = (next: Entry[]) => {
    entriesRef.current = next
    setEntriesState(next)
  }

  const refetch = useCallback(async () => {
    const [e, t] = await Promise.all([sb.from('entries').select('*'), sb.from('titles').select('*')])
    if (e.error || t.error) { setError('Sem conexão com o banco. Tentando de novo…'); setLoading(false); return }
    setError(null)
    setDbTitles((t.data ?? []).map(rowToTitle))
    t.data?.forEach((r: any) => ensured.current.add(`${r.media_type}-${r.tmdb_id}`))
    if (busy.current.size === 0) { // não pisa em edições ainda não gravadas
      ids.current.clear()
      e.data?.forEach((r: any) => { if (r.user_id === myId) ids.current.set(keyOf(`${r.media_type}-${r.tmdb_id}`, r.season_number), r.id) })
      setEntries((e.data ?? []).map(rowToEntry))
    }
    setLoading(false)
  }, [sb, myId])

  useEffect(() => {
    refetch()
    const onVisible = () => document.visibilityState === 'visible' && refetch()
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('focus', refetch)
    const iv = setInterval(refetch, 60_000)
    return () => { document.removeEventListener('visibilitychange', onVisible); window.removeEventListener('focus', refetch); clearInterval(iv) }
  }, [refetch])

  const persist = useCallback(async (titleId: string, season: number | null) => {
    const k = keyOf(titleId, season)
    const entry = entriesRef.current.find((e) => e.userId === myId && e.titleId === titleId && e.season === season)
    const id = ids.current.get(k)

    if (!entry) {
      if (id) {
        const { error } = await sb.from('entries').delete().eq('id', id)
        if (error) throw error
        ids.current.delete(k)
      }
      return
    }

    const { type, tmdbId } = parseId(titleId)
    if (!ensured.current.has(titleId)) {
      const t = catalog.current.get(titleId)
      const { error } = await sb.from('titles').upsert(
        { media_type: type, tmdb_id: tmdbId, title: t?.title ?? titleId, year: t?.year || null, overview: t?.overview ?? null, genres: t?.genres ?? [], seasons: t?.seasons ?? null, poster_path: t?.posterPath ?? null, backdrop_path: t?.backdropPath ?? null },
        { onConflict: 'media_type,tmdb_id', ignoreDuplicates: true },
      )
      if (error) throw error
      ensured.current.add(titleId)
    }

    const payload = { status: entry.status, rating: entry.rating, review: entry.review ?? null, suggested_by: entry.suggestedBy, watched_at: entry.date ?? null, updated_at: new Date().toISOString() }
    if (id) {
      const { error } = await sb.from('entries').update(payload).eq('id', id)
      if (error) throw error
      return
    }
    const ins = await sb.from('entries').insert({ user_id: myId, media_type: type, tmdb_id: tmdbId, season_number: season, ...payload }).select('id').single()
    if (ins.error?.code === '23505') { // já existia (ex.: outro aparelho): atualiza
      let q = sb.from('entries').select('id').eq('user_id', myId).eq('media_type', type).eq('tmdb_id', tmdbId)
      q = season === null ? q.is('season_number', null) : q.eq('season_number', season)
      const { data } = await q.single()
      if (data) { ids.current.set(k, data.id); await sb.from('entries').update(payload).eq('id', data.id) }
    } else if (ins.error) throw ins.error
    else ids.current.set(k, ins.data.id)
  }, [sb, myId])

  const schedule = useCallback((titleId: string, season: number | null, delay: number) => {
    const k = keyOf(titleId, season)
    busy.current.add(k)
    clearTimeout(timers.current.get(k))
    timers.current.set(k, setTimeout(() => {
      timers.current.delete(k)
      const prev = queues.current.get(k) ?? Promise.resolve()
      const run = prev
        .then(() => persist(titleId, season))
        .then(() => setError(null))
        .catch((err) => { console.error(err); setError('Não consegui salvar. Confira a conexão e tente de novo.') })
        .finally(() => { if (!timers.current.has(k)) busy.current.delete(k) })
      queues.current.set(k, run)
    }, delay))
  }, [persist])

  // estável: as telas a usam como dependência de efeitos (instável = laço de chamadas ao TMDB)
  const remember = useCallback((ts: Title[]) => {
    setRemembered((prev) => { const m = new Map(prev.map((t) => [t.id, t])); ts.forEach((t) => m.set(t.id, t)); return [...m.values()] })
  }, [])

  const store = useMemo<Store>(() => {
    const me = members.find((m) => m.id === myId) ?? { id: myId, name: session?.user.email ?? 'Você', color: COLORS[0] }
    return {
      mock: false,
      loading,
      error,
      me,
      members,
      titles,
      entries,
      setMe: () => {},
      setStatus: (titleId: string, status: Status | null) => {
        setEntries(applyStatus(entriesRef.current, myId, titleId, status))
        schedule(titleId, null, 0)
      },
      setRating: (titleId, season, rating) => {
        setEntries(applyRating(entriesRef.current, myId, titleId, season, rating))
        schedule(titleId, season, RATING_DEBOUNCE)
      },
      setReview: (titleId, review) => {
        setEntries(applyReview(entriesRef.current, myId, titleId, review))
        schedule(titleId, null, RATING_DEBOUNCE)
      },
      reset: () => {},
      remember,
    }
  }, [loading, error, members, titles, entries, myId, session, schedule, remember])

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>
}
