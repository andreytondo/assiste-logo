import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Copy } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import Poster from '../components/Poster'
import Avatar from '../components/Avatar'
import Section from '../components/Section'
import EmptyHint from '../components/EmptyHint'
import { useStore } from '../data/store'
import { useAuth } from '../auth/AuthProvider'
import { average, fmt, ratingsFor, spread } from '../data/stats'


export default function Group() {
  const { titles, entries, members, mock } = useStore()
  const { group } = useAuth()
  const INVITE = (!mock && group?.invite_code) || 'CINEMA26' // mock sem login
  const groupName = group ? group.name : members.map((m) => m.name).join(' & ')
  const [copied, setCopied] = useState(false)

  const rated = titles.filter((t) => ratingsFor(entries, t.id).length >= 2)
  const ranking = [...rated].sort((a, b) => average(entries, b.id)! - average(entries, a.id)!).slice(0, 10)
  const diverge = [...rated].filter((t) => spread(entries, t.id)! >= 1.5).sort((a, b) => spread(entries, b.id)! - spread(entries, a.id)!).slice(0, 5)
  const allWant = titles.filter((t) => members.every((m) => entries.some((e) => e.userId === m.id && e.titleId === t.id && e.season === null && e.status === 'want')))

  const Row = ({ id, right, i }: { id: string; right: string; i?: number }) => {
    const t = titles.find((x) => x.id === id)!
    return (
      <li>
        <Link to={`/titulo/${t.id}`} className="press flex items-center gap-3 p-3">
          {i != null && <span className="w-5 text-center text-sm font-bold tabular-nums text-mute">{i + 1}</span>}
          <div className="w-9 shrink-0"><Poster title={t} bare /></div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{t.title}</p>
            <p className="text-xs text-mute">{t.year}</p>
          </div>
          <span className="text-sm font-bold tabular-nums text-green">{right}</span>
        </Link>
      </li>
    )
  }

  return (
    <>
      <PageHeader title="Grupo" subtitle="Médias, ranking e divergências" />

      <div className="mx-5 flex items-center gap-3 rounded-2xl bg-surface p-4">
        <div className="flex -space-x-2">{members.map((m) => <Avatar key={m.id} member={m} size={36} />)}</div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">{groupName}</p>
          <p className="text-xs text-mute">Código de convite: <b className="tracking-widest text-ink">{INVITE}</b></p>
        </div>
        <button
          onClick={() => { navigator.clipboard?.writeText(INVITE); setCopied(true); setTimeout(() => setCopied(false), 1500) }}
          className="press flex h-9 w-9 items-center justify-center rounded-full bg-raised"
          aria-label="Copiar código"
        >
          {copied ? <Check size={16} className="text-green" /> : <Copy size={16} />}
        </button>
      </div>

      <Section title="Melhores do grupo">
        {ranking.length ? <ul className="mx-5 divide-y divide-line rounded-2xl bg-surface">{ranking.map((t, i) => <Row key={t.id} id={t.id} i={i} right={fmt(average(entries, t.id)!)} />)}</ul> : <EmptyHint>Ainda não há títulos avaliados por mais de uma pessoa.</EmptyHint>}
      </Section>

      <Section title="Maiores divergências">
        {diverge.length ? <ul className="mx-5 divide-y divide-line rounded-2xl bg-surface">{diverge.map((t) => <Row key={t.id} id={t.id} right={`± ${fmt(spread(entries, t.id)!)}`} />)}</ul> : <EmptyHint>Todo mundo concordando por enquanto.</EmptyHint>}
      </Section>

      <Section title="Todo mundo quer ver">
        {allWant.length ? <ul className="mx-5 divide-y divide-line rounded-2xl bg-surface">{allWant.map((t) => <Row key={t.id} id={t.id} right="" />)}</ul> : <EmptyHint>Nenhum título na lista de todos ainda.</EmptyHint>}
      </Section>
      <div className="h-6" />
    </>
  )
}
