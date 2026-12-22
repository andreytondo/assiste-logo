import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Check, Play, Plus } from 'lucide-react'
import Poster from '../components/Poster'
import Stars from '../components/Stars'
import Avatar from '../components/Avatar'
import Section from '../components/Section'
import Button from '../components/Button'
import Skeleton from '../components/Skeleton'
import { TitleCard, subOf } from '../components/TitleGrid'
import { useStore } from '../data/store'
import { findEntry, fmt, titleMap } from '../data/stats'
import { trendingTitles } from '../data/tmdbApi'
import { backdrop } from '../data/tmdb'
import type { Title } from '../data/types'

function Hero({ title }: { title: Title }) {
  const nav = useNavigate()
  const { entries, me, members, setStatus } = useStore()
  const mine = findEntry(entries, me.id, title.id)
  const hue = (title.tmdbId * 47) % 360
  const meta = [title.year, title.type === 'tv' ? 'Série' : 'Filme', ...title.genres.slice(0, 2)].join(' · ')

  return (
    <div className="relative h-[480px]">
      <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, hsl(${hue} 35% 26%), #14181c)` }}>
        {title.backdropPath && <img src={backdrop(title.backdropPath)} alt="" className="h-full w-full object-cover" style={{ objectPosition: '60% 30%' }} />}
      </div>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(20,24,28,.82)_0,rgba(20,24,28,.1)_30%,rgba(20,24,28,.55)_62%,#14181c_96%)]" />

      <div className="absolute inset-x-5 flex items-center justify-between" style={{ top: 'calc(env(safe-area-inset-top) + 12px)' }}>
        <div className="flex items-center gap-2 text-[15px] font-bold tracking-tight [text-shadow:0_1px_10px_rgba(0,0,0,.7)]">
          <span className="flex h-[22px] w-[22px] items-center justify-center rounded-md bg-green text-[#0b1410]"><Play size={12} strokeWidth={2.4} /></span>
          Assiste Logo
        </div>
        <div className="flex">
          {members.map((m, i) => (
            <span key={m.id} className="rounded-full border-2 border-bg" style={{ marginLeft: i ? -8 : 0 }}><Avatar member={m} size={26} /></span>
          ))}
        </div>
      </div>

      <div className="absolute inset-x-5 bottom-[18px]">
        <p className="text-[11px] font-bold tracking-[0.14em] text-green">DESTAQUE DA SEMANA</p>
        <h1 className="my-2 text-balance text-[38px] font-extrabold leading-[1.02] tracking-[-0.035em]">{title.title}</h1>
        <p className="mb-4 text-[13px] text-[#b3c0cb]">{meta}</p>
        <div className="flex gap-2.5">
          {!mine && <Button icon={<Plus size={18} strokeWidth={2.6} />} onClick={() => setStatus(title.id, 'want')}>Quero ver</Button>}
          {mine?.status === 'want' && <Button variant="active" icon={<Check size={18} strokeWidth={2.6} />} onClick={() => setStatus(title.id, null)}>Na sua lista</Button>}
          <Button variant="secondary" onClick={() => nav(`/titulo/${title.id}`)}>Detalhes</Button>
        </div>
      </div>
    </div>
  )
}

export default function Home() {
  const { titles, entries, members, me, mock, remember } = useStore()
  const tm = titleMap(titles)

  const [remoteTrending, setRemoteTrending] = useState<Title[] | null>(null)
  useEffect(() => {
    if (mock) return
    trendingTitles().then((r) => { remember(r); setRemoteTrending(r) }).catch(() => setRemoteTrending([]))
  }, [mock, remember])
  const loadingTrending = !mock && remoteTrending === null
  const trending = mock ? [...titles].reverse().slice(0, 10) : (remoteTrending ?? []).slice(0, 12)
  const hero = trending.find((t) => t.backdropPath) ?? trending[0]
  const watching = entries.filter((e) => e.userId === me.id && e.season === null && e.status === 'watching')
  const activity = entries
    .filter((e) => e.season === null && e.status === 'watched' && e.rating != null && e.date)
    .sort((a, b) => b.date!.localeCompare(a.date!))
    .slice(0, 6)

  return (
    <>
      {hero ? <Hero title={hero} /> : <Skeleton className="h-[480px]" />}

      <Section title="Continuar assistindo">
        {watching.length > 0 ? (
          <div className="no-scrollbar flex gap-3 overflow-x-auto px-5">
            {watching.map((e) => {
              const t = tm.get(e.titleId)
              return t ? <TitleCard key={e.titleId} title={t} inList={false} className="w-[118px] shrink-0" /> : null
            })}
          </div>
        ) : (
          <p className="mx-5 rounded-[14px] bg-surface p-5 text-sm leading-snug text-mute">
            Nada em andamento. Abra um título e toque em <b className="text-ink">Assistindo</b> para ele aparecer aqui.
          </p>
        )}
      </Section>

      <Section title="Em alta" aside="via TMDB · esta semana">
        <div className="no-scrollbar flex gap-3 overflow-x-auto px-5">
          {loadingTrending && [0, 1, 2].map((i) => <Skeleton key={i} className="aspect-[2/3] w-[118px] shrink-0 rounded-lg" />)}
          {trending.map((t) => <TitleCard key={t.id} title={t} className="w-[118px] shrink-0" />)}
        </div>
      </Section>

      {activity.length > 0 && (
        <Section title="Atividade do grupo">
          <ul className="mx-5">
            {activity.map((e) => {
              const t = tm.get(e.titleId)
              const who = members.find((m) => m.id === e.userId)
              if (!t || !who) return null
              return (
                <li key={`${e.userId}-${e.titleId}`} className="border-b border-[#222b33]">
                  <Link to={`/titulo/${t.id}`} className="press flex items-center gap-3 py-3">
                    <Avatar member={who} size={36} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm leading-snug"><b>{who.name}</b> avaliou <b>{t.title}</b></p>
                      <div className="mt-1 flex items-center gap-2"><Stars value={e.rating!} size={12} /><span className="text-xs font-semibold tabular-nums text-mute">{fmt(e.rating!)} · {subOf(t)}</span></div>
                    </div>
                    <div className="w-10 shrink-0"><Poster title={t} bare className="!rounded-[5px]" /></div>
                  </Link>
                </li>
              )
            })}
          </ul>
        </Section>
      )}
      <div className="h-8" />
    </>
  )
}
