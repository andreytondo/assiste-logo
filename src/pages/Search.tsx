import { Search as SearchIcon } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import EmptyHint from '../components/EmptyHint'

export default function Search() {
  return (
    <>
      <PageHeader title="Buscar" />
      <div className="px-5 pb-4">
        <label className="flex items-center gap-2 rounded-xl bg-surface px-3 py-2.5 ring-1 ring-line focus-within:ring-green">
          <SearchIcon size={18} className="text-mute" />
          <input
            type="search"
            placeholder="Filmes e séries"
            className="w-full bg-transparent text-ink placeholder:text-mute focus:outline-none"
          />
        </label>
      </div>
      <EmptyHint>A busca no catálogo do TMDB (em pt-BR) chega na fase 1.</EmptyHint>
    </>
  )
}
