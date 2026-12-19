import { useState } from 'react'
import { Search as SearchIcon } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import TitleGrid from '../components/TitleGrid'
import EmptyHint from '../components/EmptyHint'
import { useStore } from '../data/store'
import { norm } from '../data/stats'

const types = [['all', 'Tudo'], ['movie', 'Filmes'], ['tv', 'Séries']] as const

export default function Search() {
  const { titles } = useStore()
  const [q, setQ] = useState('')
  const [type, setType] = useState<(typeof types)[number][0]>('all')

  const results = titles.filter((t) => (type === 'all' || t.type === type) && norm(t.title).includes(norm(q.trim())))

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
      </div>
      {results.length ? <TitleGrid titles={results} /> : <EmptyHint>Nada encontrado para “{q}”.</EmptyHint>}
      <p className="px-5 pb-6 text-center text-xs text-mute">Catálogo fictício de teste — a busca no TMDB entra na integração.</p>
    </>
  )
}
