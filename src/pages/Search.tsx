import { useEffect, useState } from 'react'
import { Search as SearchIcon } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import TitleGrid from '../components/TitleGrid'
import EmptyHint from '../components/EmptyHint'
import { useStore } from '../data/store'
import { norm } from '../data/stats'
import { searchTitles, trendingTitles } from '../data/tmdbApi'
import type { Title } from '../data/types'

const types = [['all', 'Tudo'], ['movie', 'Filmes'], ['tv', 'Séries']] as const

export default function Search() {
  const { titles, mock, remember } = useStore()
  const [q, setQ] = useState('')
  const [type, setType] = useState<(typeof types)[number][0]>('all')
  const [remote, setRemote] = useState<Title[] | null>(null) // resultado do TMDB (busca ou em alta)
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  const query = q.trim()

  useEffect(() => {
    if (mock) return
    let alive = true
    setErr(null)
    const run = async () => {
      setLoading(true)
      try {
        const res = query.length >= 2 ? await searchTitles(query) : await trendingTitles()
        if (!alive) return
        remember(res)
        setRemote(res)
      } catch (e) {
        if (alive) { setErr(e instanceof Error ? e.message : 'Erro na busca'); setRemote([]) }
      } finally {
        if (alive) setLoading(false)
      }
    }
    const t = setTimeout(run, query.length >= 2 ? 350 : 0) // debounce só ao digitar
    return () => { alive = false; clearTimeout(t) }
  }, [query, mock, remember])

  const base = mock ? titles.filter((t) => norm(t.title).includes(norm(query))) : remote ?? []
  const results = base.filter((t) => type === 'all' || t.type === type)

  return (
    <>
      <PageHeader title="Buscar" />
      <div className="space-y-3 px-5 pb-4">
        <label className="flex items-center gap-2 rounded-xl bg-surface px-3 py-2.5 ring-1 ring-line focus-within:ring-green">
          <SearchIcon size={18} className="text-mute" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filmes e séries"
            className="w-full bg-transparent text-ink placeholder:text-mute focus:outline-none"
          />
        </label>
        <div className="flex gap-2">
          {types.map(([k, label]) => (
            <button key={k} onClick={() => setType(k)} className={`press rounded-full px-3.5 py-1.5 text-sm ${type === k ? 'bg-ink text-bg font-semibold' : 'bg-surface text-mute'}`}>
              {label}
            </button>
          ))}
        </div>
        {!mock && query.length < 2 && <p className="text-xs font-semibold uppercase tracking-widest text-mute">Em alta esta semana</p>}
      </div>
      {err && <p className="mx-5 mb-3 rounded-lg bg-raised px-3 py-2 text-sm text-orange">{err}</p>}
      {loading && !results.length ? (
        <p className="px-5 text-center text-sm text-mute">Buscando…</p>
      ) : results.length ? (
        <TitleGrid titles={results} />
      ) : (
        !err && <EmptyHint>Nada encontrado para “{q}”.</EmptyHint>
      )}
      {mock && <p className="px-5 pb-6 text-center text-xs text-mute">Catálogo fictício de teste (sem Supabase configurado).</p>}
    </>
  )
}
