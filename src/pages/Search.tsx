import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, CloudOff, Film, Search as SearchIcon, X } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import TitleGrid, { subOf } from '../components/TitleGrid'
import Poster from '../components/Poster'
import Skeleton from '../components/Skeleton'
import EmptyState from '../components/EmptyState'
import Button from '../components/Button'
import Chip from '../components/Chip'
import { useStore } from '../data/store'
import { norm } from '../data/stats'
import { searchTitles, trendingTitles } from '../data/tmdbApi'
import type { Title } from '../data/types'

const types = [['all', 'Tudo'], ['movie', 'Filmes'], ['tv', 'Séries']] as const
const RECENT_KEY = 'assiste-logo:buscas-recentes'
const loadRecent = (): string[] => { try { return JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]') } catch { return [] } }

export default function Search() {
  const { titles, mock, remember } = useStore()
  const [q, setQ] = useState('')
  const [type, setType] = useState<(typeof types)[number][0]>('all')
  const [remote, setRemote] = useState<Title[] | null>(null) // resultado do TMDB (busca ou em alta)
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [retry, setRetry] = useState(0)
  const [recent, setRecent] = useState<string[]>(loadRecent)

  const query = q.trim()
  const searching = query.length >= 2

  useEffect(() => {
    if (mock) return
    let alive = true
    setErr(null)
    const run = async () => {
      setLoading(true)
      try {
        const res = searching ? await searchTitles(query) : await trendingTitles()
        if (!alive) return
        remember(res)
        setRemote(res)
        if (searching && res.length) {
          const next = [query, ...loadRecent().filter((r) => r.toLowerCase() !== query.toLowerCase())].slice(0, 6)
          localStorage.setItem(RECENT_KEY, JSON.stringify(next))
          setRecent(next)
        }
      } catch (e) {
        if (alive) { setErr(e instanceof Error ? e.message : 'Erro na busca'); setRemote([]) }
      } finally {
        if (alive) setLoading(false)
      }
    }
    const t = setTimeout(run, searching ? 400 : 0) // debounce só ao digitar
    return () => { alive = false; clearTimeout(t) }
  }, [query, searching, mock, remember, retry])

  const base = mock ? titles.filter((t) => norm(t.title).includes(norm(query))) : remote ?? []
  const results = base.filter((t) => type === 'all' || t.type === type)
  const showTrending = !mock && !searching

  return (
    <>
      <PageHeader title="Buscar" />
      <div className="px-5 pb-1">
        <label className="flex h-14 items-center gap-3 rounded-2xl border border-line bg-surface px-4 text-mute transition-colors focus-within:border-green">
          <SearchIcon size={22} className="shrink-0" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filmes e séries"
            aria-label="Buscar títulos"
            className="h-full min-w-0 flex-1 bg-transparent text-[17px] font-medium text-ink placeholder:text-mute focus:outline-none"
          />
          {q && (
            <button onClick={() => setQ('')} aria-label="Limpar busca" className="press flex h-7 w-7 items-center justify-center rounded-full bg-line text-ink"><X size={14} strokeWidth={2.4} /></button>
          )}
        </label>
        <div className="mt-3 flex gap-2">
          {types.map(([k, label]) => <Chip key={k} active={type === k} onClick={() => setType(k)}>{label}</Chip>)}
        </div>
      </div>

      {showTrending && !err && recent.length > 0 && (
        <div className="px-5 pt-6">
          <p className="mb-3 text-xs font-bold tracking-[0.12em] text-mute">BUSCAS RECENTES</p>
          <div className="flex flex-wrap gap-2">
            {recent.map((r) => (
              <button key={r} onClick={() => setQ(r)} className="press h-9 rounded-full border border-line px-3.5 text-sm font-medium">{r}</button>
            ))}
          </div>
        </div>
      )}

      {err ? (
        <EmptyState tone="orange" icon={<CloudOff size={30} strokeWidth={1.6} />} title="Não consegui buscar agora" action={<Button variant="outline" onClick={() => setRetry((n) => n + 1)}>Tentar de novo</Button>}>
          {err}
        </EmptyState>
      ) : loading && !results.length ? (
        <div className="grid grid-cols-3 gap-3 px-5 pt-6">
          {[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="aspect-[2/3] rounded-lg" />)}
        </div>
      ) : showTrending ? (
        <>
          <h2 className="px-5 pb-1.5 pt-8 text-[19px] font-bold tracking-[-0.02em]">Em alta agora</h2>
          <ul className="px-5">
            {results.slice(0, 10).map((t, i) => (
              <li key={t.id} className="border-b border-[#222b33]">
                <Link to={`/titulo/${t.id}`} className="press flex items-center gap-3.5 py-2.5">
                  <span className="w-[26px] shrink-0 text-center text-[26px] font-extrabold tracking-[-0.04em] text-[#6b7b88]">{i + 1}</span>
                  <div className="w-12 shrink-0"><Poster title={t} bare className="!rounded-md" /></div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-semibold">{t.title}</p>
                    <p className="mt-[3px] text-xs text-mute">{subOf(t)}</p>
                  </div>
                  <ChevronRight size={18} className="text-[#5b6b78]" />
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : results.length ? (
        <>
          <p className="px-5 pb-3 pt-5 text-[13px] text-mute">{results.length} resultado{results.length === 1 ? '' : 's'}</p>
          <TitleGrid titles={results} />
        </>
      ) : (
        <EmptyState icon={<Film size={30} strokeWidth={1.6} />} title={`Nada encontrado para “${query}”`} action={<Button variant="outline" className="!h-11 !text-sm" onClick={() => setQ('')}>Limpar busca</Button>}>
          Confira a grafia ou tente o título original. O catálogo vem do TMDB.
        </EmptyState>
      )}
      {mock && <p className="px-5 pb-6 pt-8 text-center text-xs text-mute">Catálogo fictício de teste (sem Supabase configurado).</p>}
    </>
  )
}
