import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import Poster from '../components/Poster'
import Stars from '../components/Stars'
import Avatar from '../components/Avatar'
import Section from '../components/Section'
import { useStore } from '../data/store'
import { fmt, titleMap } from '../data/stats'
import { trendingTitles } from '../data/tmdbApi'
import type { Title } from '../data/types'

export default function Home() {
  const { titles, entries, members, me, mock, remember } = useStore()
  const tm = titleMap(titles)

  const [remoteTrending, setRemoteTrending] = useState<Title[] | null>(null)
  useEffect(() => {
    if (mock) return
    trendingTitles().then((r) => { remember(r); setRemoteTrending(r) }).catch(() => setRemoteTrending([]))
  }, [mock, remember])
  const trending = mock ? [...titles].reverse().slice(0, 10) : (remoteTrending ?? []).slice(0, 12)
  const watching = entries.filter((e) => e.userId === me.id && e.season === null && e.status === 'watching')
  const activity = entries
    .filter((e) => e.season === null && e.status === 'watched' && e.rating != null && e.date)
    .sort((a, b) => b.date!.localeCompare(a.date!))
    .slice(0, 6)

  return (
    <>
      <PageHeader title="Assiste Logo" subtitle={`Oi, ${me.name}! O que vamos ver hoje?`} />

      {watching.length > 0 && (
        <Section title="Continuar assistindo">
          <div className="no-scrollbar flex gap-3 overflow-x-auto px-5">
            {watching.map((e) => {
              const t = tm.get(e.titleId)
              if (!t) return null
              return (
                <Link key={e.titleId} to={`/titulo/${t.id}`} className="press w-28 shrink-0"><Poster title={t} /></Link>
              )
            })}
          </div>
        </Section>
      )}

      <Section title="Em alta">
        <div className="no-scrollbar flex gap-3 overflow-x-auto px-5">
          {!mock && remoteTrending === null && [0, 1, 2, 3].map((i) => <div key={i} className="aspect-[2/3] w-28 shrink-0 animate-pulse rounded-md bg-surface" />)}
          {trending.map((t) => (
            <Link key={t.id} to={`/titulo/${t.id}`} className="press w-28 shrink-0"><Poster title={t} /></Link>
          ))}
        </div>
      </Section>

      <Section title="Atividade do grupo">
        <ul className="mx-5 divide-y divide-line rounded-2xl bg-surface">
          {activity.map((e) => {
            const t = tm.get(e.titleId)
            const who = members.find((m) => m.id === e.userId)
            if (!t || !who) return null
            return (
              <li key={`${e.userId}-${e.titleId}`}>
                <Link to={`/titulo/${t.id}`} className="press flex items-center gap-3 p-3">
                  <div className="w-10 shrink-0"><Poster title={t} bare /></div>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 truncate text-sm"><Avatar member={who} size={18} /><b>{who.name}</b> avaliou</p>
                    <p className="truncate text-sm text-mute">{t.title}</p>
                    <div className="mt-0.5 flex items-center gap-2"><Stars value={e.rating!} size={12} /><span className="text-xs font-semibold tabular-nums">{fmt(e.rating!)}</span></div>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      </Section>
      <div className="h-6" />
    </>
  )
}
