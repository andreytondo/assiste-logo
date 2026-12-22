import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import TitleGrid from '../components/TitleGrid'
import EmptyHint from '../components/EmptyHint'
import { useStore } from '../data/store'
import { STATUS_LABEL, type Status } from '../data/types'
import { average, findEntry } from '../data/stats'

const tabs: Status[] = ['want', 'watching', 'watched']
const sorts = [['recent', 'Recentes'], ['mine', 'Minha nota'], ['group', 'Média'], ['az', 'A–Z']] as const

export default function Lists() {
  const { titles, entries, me } = useStore()
  const [tab, setTab] = useState<Status>('want')
  const [sort, setSort] = useState<(typeof sorts)[number][0]>('recent')

  const mineOf = (id: string) => findEntry(entries, me.id, id)
  const list = titles
    .filter((t) => mineOf(t.id)?.status === tab)
    .sort((a, b) => {
      if (sort === 'az') return a.title.localeCompare(b.title, 'pt-BR')
      if (sort === 'mine') return (mineOf(b.id)?.rating ?? -1) - (mineOf(a.id)?.rating ?? -1)
      if (sort === 'group') return (average(entries, b.id) ?? -1) - (average(entries, a.id) ?? -1)
      return (mineOf(b.id)?.date ?? '').localeCompare(mineOf(a.id)?.date ?? '')
    })

  return (
    <>
      <PageHeader title="Listas" />
      <div className="space-y-3 px-5 pb-4">
        <div className="flex rounded-xl bg-surface p-1">
          {tabs.map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`press flex-1 rounded-lg py-1.5 text-sm font-medium ${tab === t ? 'bg-raised text-ink' : 'text-mute'}`}>
              {STATUS_LABEL[t]}
            </button>
          ))}
        </div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {sorts.map(([k, label]) => (
            <button key={k} onClick={() => setSort(k)} className={`press shrink-0 rounded-full px-3 py-1 text-xs ${sort === k ? 'bg-ink font-semibold text-bg' : 'bg-surface text-mute'}`}>
              {label}
            </button>
          ))}
        </div>
        <p className="text-xs text-mute">{list.length} título{list.length === 1 ? '' : 's'}</p>
      </div>
      {list.length ? <TitleGrid titles={list} inList={false} /> : <EmptyHint>Nada em “{STATUS_LABEL[tab]}” ainda.</EmptyHint>}
    </>
  )
}
