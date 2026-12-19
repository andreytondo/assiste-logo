import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import EmptyHint from '../components/EmptyHint'

const tabs = ['Quero ver', 'Assistindo', 'Assistidos'] as const

export default function Lists() {
  const [tab, setTab] = useState<(typeof tabs)[number]>('Quero ver')
  return (
    <>
      <PageHeader title="Listas" />
      <div className="px-5 pb-4">
        <div className="flex rounded-xl bg-surface p-1">
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`press flex-1 rounded-lg py-1.5 text-sm font-medium ${tab === t ? 'bg-raised text-ink' : 'text-mute'}`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
      <EmptyHint>Nada em “{tab}” ainda.</EmptyHint>
    </>
  )
}
