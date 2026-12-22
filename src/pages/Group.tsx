import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Copy, Share } from 'lucide-react'
import Poster from '../components/Poster'
import Avatar from '../components/Avatar'
import Section from '../components/Section'
import EmptyHint from '../components/EmptyHint'
import Button from '../components/Button'
import { TitleCard, subOf } from '../components/TitleGrid'
import { Star } from 'lucide-react'
import { useStore } from '../data/store'
import { useAuth } from '../auth/AuthProvider'
import { average, fmt, ratingsFor, spread } from '../data/stats'

const rankColor = (i: number) => (i === 0 ? '#00e054' : i < 3 ? '#e8edf1' : '#6b7b88')

export default function Group() {
  const { titles, entries, members, mock } = useStore()
  const { group } = useAuth()
  const invite = (!mock && group?.invite_code) || 'CINEMA26' // mock sem login
  const groupName = group ? group.name : members.map((m) => m.name).join(' & ')
  const [copied, setCopied] = useState(false)

  const copy = () => { navigator.clipboard?.writeText(invite); setCopied(true); setTimeout(() => setCopied(false), 1600) }
  const share = async () => {
    const text = `Entra no meu grupo no Assiste Logo! Código de convite: ${invite}`
    if (navigator.share) { try { await navigator.share({ title: 'Assiste Logo', text }); return } catch { /* cancelou */ } }
    copy()
  }

  const rated = titles.filter((t) => ratingsFor(entries, t.id).length >= 2)
  const ranking = [...rated].sort((a, b) => average(entries, b.id)! - average(entries, a.id)!).slice(0, 10)
  const diverge = [...rated].filter((t) => spread(entries, t.id)! >= 1.5).sort((a, b) => spread(entries, b.id)! - spread(entries, a.id)!).slice(0, 5)
  const allWant = titles.filter((t) => members.every((m) => entries.some((e) => e.userId === m.id && e.titleId === t.id && e.season === null && e.status === 'want')))

  const all = entries.filter((e) => e.season === null && e.rating != null)
  const groupAvg = all.length ? all.reduce((s, e) => s + e.rating!, 0) / all.length : null
  const memberAvg = (id: string) => { const r = all.filter((e) => e.userId === id); return r.length ? r.reduce((s, e) => s + e.rating!, 0) / r.length : null }
  const common = titles.filter((t) => members.every((m) => entries.some((e) => e.userId === m.id && e.titleId === t.id && e.season === null && e.rating != null)))
  const agree = common.filter((t) => spread(entries, t.id)! <= 2) // até 1 estrela (2 pontos) de diferença

  return (
    <>
      <div className="safe-top px-5 pt-6">
        <p className="text-xs font-bold tracking-[0.14em] text-mute">GRUPO</p>
        <h1 className="mt-1 text-[34px] font-extrabold leading-tight tracking-[-0.035em]">{groupName}</h1>
        <div className="mt-3 flex items-center gap-2.5">
          <div className="flex">{members.map((m, i) => <span key={m.id} className="rounded-full border-2 border-bg" style={{ marginLeft: i ? -8 : 0 }}><Avatar member={m} size={32} /></span>)}</div>
          <p className="text-sm text-mute">{members.map((m) => m.name).join(' e ')}{common.length > 0 && ` · ${common.length} título${common.length === 1 ? '' : 's'} em comum`}</p>
        </div>
      </div>

      <div className="mx-5 mt-[22px] rounded-[18px] border border-line bg-surface px-[18px] pb-4 pt-[18px]">
        <p className="text-xs font-bold tracking-[0.12em] text-mute">CÓDIGO DE CONVITE</p>
        <div className="mt-2.5 flex items-center justify-between">
          <p className="text-[30px] font-extrabold tracking-[0.12em] tabular-nums">{invite}</p>
          <button onClick={copy} className={`press flex h-11 items-center gap-2 rounded-full border px-4 text-sm font-bold transition-colors ${copied ? 'border-green bg-active text-green' : 'border-[#3a4753]'}`}>
            {copied ? <Check size={16} strokeWidth={2.6} /> : <Copy size={16} />}{copied ? 'Copiado' : 'Copiar'}
          </button>
        </div>
        <p className="mt-2 text-[13px] text-mute">Quem digitar esse código entra no grupo.</p>
        <Button onClick={share} icon={<Share size={17} strokeWidth={2.2} />} className="mt-3.5 !h-[46px] w-full !text-sm">Convidar mais gente</Button>
      </div>

      <div className="mx-5 mt-3.5 rounded-[18px] border border-[#14401f] bg-active p-5">
        <p className="text-xs font-bold tracking-[0.12em] text-green">MÉDIA DO GRUPO</p>
        <div className="mt-2.5 flex items-center justify-between">
          <p className="flex items-center gap-2.5 text-5xl font-extrabold leading-none tracking-[-0.05em] text-green"><Star size={34} fill="currentColor" strokeWidth={0} />{groupAvg != null ? fmt(groupAvg) : '—'}</p>
          <div className="text-right text-[13px] leading-relaxed text-[#b9d2c1]">
            {members.map((m) => <p key={m.id}><b style={{ color: m.color }}>{m.name}</b> {memberAvg(m.id) != null ? fmt(memberAvg(m.id)!) : '—'}</p>)}
          </div>
        </div>
        {common.length > 0 && <p className="mt-3 text-[13px] text-[#9fb8a8]">Concordam (até 1 estrela de diferença) em {agree.length} dos {common.length} títulos que todos viram.</p>}
      </div>

      <Section title="Mais bem avaliados" aside="Média do grupo">
        {ranking.length ? (
          <ul className="px-5">
            {ranking.map((t, i) => (
              <li key={t.id} className="border-b border-[#222b33]">
                <Link to={`/titulo/${t.id}`} className="press flex items-center gap-3.5 py-[11px]">
                  <span className="w-6 shrink-0 text-center text-2xl font-extrabold tracking-[-0.04em]" style={{ color: rankColor(i) }}>{i + 1}</span>
                  <div className="w-[46px] shrink-0"><Poster title={t} bare className="!rounded-md" /></div>
                  <div className="min-w-0 flex-1"><p className="truncate text-[15px] font-semibold">{t.title}</p><p className="mt-[3px] text-xs text-mute">{subOf(t)}</p></div>
                  <span className="flex shrink-0 items-center gap-[5px] text-[17px] font-extrabold tracking-[-0.02em]"><Star size={15} className="text-green" fill="currentColor" strokeWidth={0} />{fmt(average(entries, t.id)!)}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : <EmptyHint>Ainda não há títulos avaliados por mais de uma pessoa.</EmptyHint>}
      </Section>

      <Section title="Maiores divergências">
        {diverge.length ? (
          <div className="flex flex-col gap-2.5 px-5">
            {diverge.map((t) => {
              const r = ratingsFor(entries, t.id)
              const pos = r.map((e) => (e.rating / 10) * 100)
              const lo = Math.min(...pos), hi = Math.max(...pos)
              return (
                <Link key={t.id} to={`/titulo/${t.id}`} className="press flex items-center gap-3.5 rounded-2xl border border-[#232d35] bg-surface p-3.5">
                  <div className="w-[54px] shrink-0"><Poster title={t} bare className="!rounded-md" /></div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate text-[15px] font-bold">{t.title}</p>
                      <span className="shrink-0 text-xs font-bold text-orange">± {fmt(spread(entries, t.id)!)}</span>
                    </div>
                    <div className="relative mx-1.5 mb-2.5 mt-[18px] h-1.5 rounded-full bg-line">
                      <div className="absolute top-0 h-1.5 rounded-full bg-[#4a5966]" style={{ left: `${lo}%`, width: `${hi - lo}%` }} />
                      {r.map((e) => {
                        const m = members.find((x) => x.id === e.userId)
                        return <span key={e.userId} className="absolute -top-1 -ml-[7px] h-3.5 w-3.5 rounded-full border-2 border-surface" style={{ left: `${(e.rating / 10) * 100}%`, background: m?.color }} />
                      })}
                    </div>
                    <div className="flex justify-between text-xs font-semibold">
                      {r.map((e) => { const m = members.find((x) => x.id === e.userId); return <span key={e.userId} style={{ color: m?.color }}>{m?.name} {fmt(e.rating)}</span> })}
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        ) : <EmptyHint>Todo mundo concordando por enquanto.</EmptyHint>}
      </Section>

      <Section title="Todo mundo quer ver" aside="Na lista de todos">
        {allWant.length ? (
          <div className="no-scrollbar flex gap-3 overflow-x-auto px-5">
            {allWant.map((t) => <TitleCard key={t.id} title={t} inList={false} className="w-[118px] shrink-0" />)}
          </div>
        ) : <EmptyHint>Nenhum título está na lista de todo mundo ainda.</EmptyHint>}
      </Section>
      <div className="h-8" />
    </>
  )
}
