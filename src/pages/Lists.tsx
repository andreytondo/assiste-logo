import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDownUp, Bookmark, Check, Search as SearchIcon } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import TitleGrid from '../components/TitleGrid'
import EmptyState from '../components/EmptyState'
import Chip from '../components/Chip'
import { useStore } from '../data/store'
import { STATUS_LABEL, type Status } from '../data/types'
import { average, findEntry } from '../data/stats'

const tabs: Status[] = ['want', 'watching', 'watched']
const sorts = [['recent', 'Recentes'], ['group', 'Média do grupo'], ['mine', 'Minha nota'], ['year', 'Ano'], ['az', 'A–Z']] as const
const kinds = [['all', 'Tudo'], ['movie', 'Filmes'], ['tv', 'Séries']] as const

const EMPTY: Record<Status, [string, string]> = {
  want: ['Sua lista está vazia', 'Busque um filme ou série e toque em “Quero ver” para guardar aqui.'],
  watching: ['Nada em andamento', 'Quando começar algo, marque como “Assistindo” para acompanhar aqui.'],
  watched: ['Nada assistido ainda', 'Marque os títulos que você já viu e dê sua nota.'],
}

export default function Lists() {
  const { titles, entries, me } = useStore()
  const [tab, setTab] = useState<Status>('want')
  const [sort, setSort] = useState<(typeof sorts)[number][0]>('recent')
  const [kind, setKind] = useState<(typeof kinds)[number][0]>('all')
  const [genre, setGenre] = useState<string | null>(null)
  const [menu, setMenu] = useState(false)

  const mineOf = (id: string) => findEntry(entries, me.id, id)
  const byStatus = (s: Status) => titles.filter((t) => mineOf(t.id)?.status === s)
  const inTab = byStatus(tab).filter((t) => kind === 'all' || t.type === kind)
  const genres = [...new Set(inTab.flatMap((t) => t.genres))].sort((a, b) => a.localeCompare(b, 'pt-BR'))
  const list = inTab
    .filter((t) => !genre || t.genres.includes(genre))
    .sort((a, b) => {
      if (sort === 'az') return a.title.localeCompare(b.title, 'pt-BR')
      if (sort === 'year') return b.year - a.year
      if (sort === 'mine') return (mineOf(b.id)?.rating ?? -1) - (mineOf(a.id)?.rating ?? -1)
      if (sort === 'group') return (average(entries, b.id) ?? -1) - (average(entries, a.id) ?? -1)
      return (mineOf(b.id)?.date ?? '').localeCompare(mineOf(a.id)?.date ?? '')
    })
  const sortLabel = sorts.find(([k]) => k === sort)![1]
  const filtered = kind !== 'all' || genre != null

  return (
    <>
      <PageHeader
        title="Listas"
        right={
          <div className="relative">
            <button onClick={() => setMenu(!menu)} aria-label="Ordenar" aria-expanded={menu} className={`press flex h-10 items-center gap-2 rounded-full border border-line pl-3 pr-3.5 text-[13px] font-semibold ${menu ? 'bg-raised' : ''}`}>
              <ArrowDownUp size={17} strokeWidth={1.8} />{sortLabel}
            </button>
            {menu && (
              <>
                <button aria-label="Fechar menu" className="fixed inset-0 z-10 cursor-default" onClick={() => setMenu(false)} />
                <div className="page-in absolute right-0 top-12 z-20 w-[210px] rounded-[14px] border border-[#33404b] bg-raised p-1.5 shadow-[0_18px_40px_rgba(0,0,0,.5)]">
                  {sorts.map(([k, label]) => (
                    <button key={k} onClick={() => { setSort(k); setMenu(false) }} className={`flex h-11 w-full items-center justify-between rounded-[9px] px-3 text-left text-sm font-semibold ${sort === k ? 'text-green' : 'text-ink'}`}>
                      {label}{sort === k && <Check size={16} strokeWidth={2.6} />}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        }
      />

      <div className="mx-5 flex border-b border-line">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => { setTab(t); setGenre(null) }}
            aria-pressed={tab === t}
            className={`-mb-px h-[46px] flex-1 border-b-2 text-sm font-bold transition-colors ${tab === t ? 'border-green text-ink' : 'border-transparent text-mute'}`}
          >
            {STATUS_LABEL[t]} <span className="font-medium opacity-70">{byStatus(t).length}</span>
          </button>
        ))}
      </div>

      {byStatus(tab).length > 0 && (
        <>
          <div className="flex gap-2 px-5 pt-4">
            {kinds.map(([k, label]) => <Chip key={k} active={kind === k} onClick={() => { setKind(k); setGenre(null) }}>{label}</Chip>)}
          </div>
          {genres.length > 1 && (
            <div className="no-scrollbar flex gap-2 overflow-x-auto px-5 pt-2.5">
              <Chip kind="genre" active={genre == null} onClick={() => setGenre(null)}>Todos</Chip>
              {genres.map((g) => <Chip key={g} kind="genre" active={genre === g} onClick={() => setGenre(genre === g ? null : g)}>{g}</Chip>)}
            </div>
          )}
        </>
      )}

      {list.length ? (
        <div className="pt-[22px]"><TitleGrid titles={list} inList={false} /></div>
      ) : filtered ? (
        <EmptyState icon={<Bookmark size={30} strokeWidth={1.6} />} title="Nada com esses filtros">Tire um filtro para ver o resto da lista.</EmptyState>
      ) : (
        <EmptyState
          icon={<Bookmark size={30} strokeWidth={1.6} />}
          title={EMPTY[tab][0]}
          action={<Link to="/buscar" className="press inline-flex h-12 items-center gap-2 rounded-full bg-green px-6 text-[15px] font-bold text-[#0b1410]"><SearchIcon size={18} strokeWidth={2.4} />Buscar títulos</Link>}
        >
          {EMPTY[tab][1]}
        </EmptyState>
      )}
    </>
  )
}
