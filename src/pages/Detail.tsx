import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Bookmark, Check, ChevronLeft, Eye, Star, X } from 'lucide-react'
import Poster from '../components/Poster'
import Skeleton from '../components/Skeleton'
import StarRating from '../components/StarRating'
import Avatar from '../components/Avatar'
import Section from '../components/Section'
import { useStore } from '../data/store'
import { average, findEntry, fmt, memberName } from '../data/stats'
import { STATUS_LABEL, type Member, type Status } from '../data/types'
import { backdrop } from '../data/tmdb'
import { parseTitleId, titleDetail } from '../data/tmdbApi'

const STATUS_ICON = { want: Bookmark, watching: Eye, watched: Check } as const

const caps = 'text-xs font-bold uppercase tracking-[0.12em] text-mute'

/** "Sua nota": estrelas arrastáveis + valor grande. */
function MyRating({ titleId, season }: { titleId: string; season: number | null }) {
  const { me, entries, setRating } = useStore()
  const mine = findEntry(entries, me.id, titleId, season)?.rating ?? null
  return (
    <div className="mx-5 mt-[18px] rounded-[20px] border border-line bg-surface p-5">
      <div className="flex items-baseline justify-between">
        <p className={caps}>{season == null ? 'Sua nota' : `Sua nota · temporada ${season}`}</p>
        <div className="flex items-center gap-3">
          <span className="text-xs text-mute">Toque ou arraste</span>
          {mine != null && (
            <button onClick={() => setRating(titleId, season, null)} className="press -my-3.5 -mr-2 h-11 px-2 text-[12.5px] font-bold text-orange">Limpar</button>
          )}
        </div>
      </div>
      <div className="mt-3.5 flex items-center justify-between">
        <div className="py-2"><StarRating value={mine} onChange={(v) => setRating(titleId, season, v)} size={44} /></div>
        <p className={`w-16 text-right text-[34px] font-extrabold tracking-[-0.04em] tabular-nums ${mine != null ? 'text-green' : 'text-mute'}`}>{mine != null ? fmt(mine) : '—'}</p>
      </div>
    </div>
  )
}

/** Notas do grupo: uma coluna por pessoa (você primeiro) + a média. */
function GroupRatings({ titleId }: { titleId: string }) {
  const { me, members, entries } = useStore()
  const avg = average(entries, titleId, null)
  const ordered: Member[] = [me, ...members.filter((m) => m.id !== me.id)]
  return (
    <>
      <h2 className="px-5 pt-[26px] text-[19px] font-bold tracking-[-0.02em]">Notas do grupo</h2>
      <div className="grid gap-2.5 px-5 pt-3" style={{ gridTemplateColumns: `repeat(${ordered.length + 1}, minmax(0, 1fr))` }}>
        {ordered.map((m) => {
          const e = findEntry(entries, m.id, titleId, null)
          return (
            <div key={m.id} className="rounded-2xl border border-[#232d35] bg-surface px-3 py-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: m.color }}>
                <Avatar member={m} size={18} />
                <span className="truncate">{m.id === me.id ? 'Você' : m.name}</span>
              </div>
              <p className="mt-2.5 text-[26px] font-extrabold tracking-[-0.03em] tabular-nums">{e?.rating != null ? fmt(e.rating) : '—'}</p>
              <p className="mt-0.5 text-[11px] text-mute">{e ? STATUS_LABEL[e.status] : 'Sem registro'}</p>
            </div>
          )
        })}
        <div className="rounded-2xl border border-[#14401f] bg-active px-3 py-3.5">
          <p className="text-xs font-semibold text-green">Média</p>
          <p className="mt-2.5 text-[26px] font-extrabold tracking-[-0.03em] tabular-nums text-green">{avg != null ? fmt(avg) : '—'}</p>
        </div>
      </div>
    </>
  )
}

function Seasons({ titleId, count }: { titleId: string; count: number }) {
  const { me, entries, setRating } = useStore()
  return (
    <Section title="Temporadas" aside="toque nas estrelas para avaliar">
      <ul className="mx-5">
        {Array.from({ length: count }, (_, i) => i + 1).map((n) => {
          const avg = average(entries, titleId, n)
          const myR = findEntry(entries, me.id, titleId, n)?.rating ?? null
          return (
            <li key={n} className="flex items-center justify-between gap-2.5 border-b border-[#222b33] py-3">
              <div className="min-w-0">
                <p className="text-[15px] font-semibold">Temporada {n}</p>
                <p className="mt-0.5 text-xs text-mute">{avg != null ? `Média do grupo ${fmt(avg)}` : 'Sem notas ainda'}</p>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="py-3"><StarRating value={myR} onChange={(v) => setRating(titleId, n, v)} size={21} /></div>
                <span className={`w-8 text-right text-sm font-bold tabular-nums ${myR != null ? 'text-green' : 'text-mute'}`}>{myR != null ? fmt(myR) : '—'}</span>
                {myR != null ? (
                  <button onClick={() => setRating(titleId, n, null)} aria-label={`Limpar nota da temporada ${n}`} className="press -mr-2 flex h-9 w-9 items-center justify-center text-mute"><X size={14} /></button>
                ) : <span className="w-7" />}
              </div>
            </li>
          )
        })}
      </ul>
    </Section>
  )
}

function DetailSkeleton() {
  return (
    <div>
      <Skeleton className="h-[330px]" />
      <div className="-mt-[118px] flex items-end gap-4 px-5">
        <Skeleton className="relative h-[177px] w-[118px] shrink-0 rounded-[10px]" />
        <div className="flex-1 space-y-3 pb-1"><Skeleton className="h-3 w-16 rounded" /><Skeleton className="h-6 w-4/5 rounded" /><Skeleton className="h-3 w-1/2 rounded" /></div>
      </div>
      <div className="mt-6 grid grid-cols-3 gap-2.5 px-5"><Skeleton className="h-[62px] rounded-[14px]" /><Skeleton className="h-[62px] rounded-[14px]" /><Skeleton className="h-[62px] rounded-[14px]" /></div>
    </div>
  )
}

export default function Detail() {
  const { id } = useParams()
  const nav = useNavigate()
  const { titles, entries, me, members, setStatus, mock, remember } = useStore()
  const [missing, setMissing] = useState(false)
  const [more, setMore] = useState(false)

  const title = titles.find((t) => t.id === id)
  const needsDetail = !mock && !!id && (!title || (title.type === 'tv' && !title.seasons))

  // Abriu direto pelo link, ou veio de uma lista sem nº de temporadas: completa pelo TMDB
  useEffect(() => {
    if (!needsDetail || !id) return
    const { type, tmdbId } = parseTitleId(id)
    if ((type !== 'movie' && type !== 'tv') || !tmdbId) { setMissing(true); return }
    titleDetail(type, tmdbId).then((t) => remember([t])).catch(() => setMissing(true))
  }, [needsDetail, id, remember])

  if (!title) return missing || mock ? <p className="p-8 text-center text-mute">Título não encontrado.</p> : <DetailSkeleton />

  const mine = findEntry(entries, me.id, title.id)
  const suggested = mine?.suggestedBy ?? entries.find((e) => e.titleId === title.id && e.season === null)?.suggestedBy ?? []
  const avg = average(entries, title.id, null)
  const hue = (title.tmdbId * 47) % 360
  const longText = (title.overview?.length ?? 0) > 180

  return (
    <div className="pb-10">
      <div className="relative h-[330px]">
        <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, hsl(${hue} 35% 26%), #14181c)` }}>
          {title.backdropPath && <img src={backdrop(title.backdropPath)} alt="" className="h-full w-full object-cover" />}
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(20,24,28,.6)_0,rgba(20,24,28,0)_30%,rgba(20,24,28,.6)_70%,#14181c_100%)]" />
        <button
          onClick={() => nav(-1)}
          className="press absolute left-4 flex h-11 w-11 items-center justify-center rounded-full bg-[rgba(14,18,22,.62)] backdrop-blur-xl"
          style={{ top: 'calc(env(safe-area-inset-top) + 10px)' }}
          aria-label="Voltar"
        >
          <ChevronLeft size={22} strokeWidth={2.2} />
        </button>
      </div>

      <div className="relative -mt-[118px] flex items-end gap-4 px-5">
        <div className="w-[118px] shrink-0 rounded-[10px] shadow-[0_14px_34px_rgba(0,0,0,.6)]"><Poster title={title} className="!rounded-[10px]" /></div>
        <div className="min-w-0 pb-1">
          <p className="text-[11px] font-bold tracking-[0.12em] text-mute">
            {title.type === 'movie' ? 'FILME' : `SÉRIE${title.seasons ? ` · ${title.seasons} TEMPORADA${title.seasons === 1 ? '' : 'S'}` : ''}`}
          </p>
          <h1 className="mt-1 text-balance text-[26px] font-extrabold leading-[1.06] tracking-[-0.03em]">{title.title}</h1>
          <p className="mt-2 text-[13px] text-[#b3c0cb]">{title.year}</p>
          {avg != null && (
            <span className="mt-2.5 inline-flex h-7 items-center gap-1.5 rounded-full border border-[#14401f] bg-active pl-[9px] pr-[11px] text-[12.5px] font-bold text-green">
              <Star size={13} fill="currentColor" strokeWidth={0} /> {fmt(avg)} no grupo
            </span>
          )}
        </div>
      </div>

      {title.genres.length > 0 && (
        <div className="flex flex-wrap gap-2 px-5 pt-4">
          {title.genres.map((g) => (
            <span key={g} className="flex h-7 items-center rounded-full border border-line bg-surface px-3 text-[12.5px] font-semibold text-[#c9d3db]">{g}</span>
          ))}
        </div>
      )}

      <div className="grid grid-cols-3 gap-2.5 px-5 pt-5">
        {(Object.keys(STATUS_LABEL) as Status[]).map((s) => {
          const Icon = STATUS_ICON[s]
          const active = mine?.status === s
          return (
            <button
              key={s}
              onClick={() => setStatus(title.id, active ? null : s)}
              aria-pressed={active}
              className={`press flex h-[62px] flex-col items-center justify-center gap-[5px] rounded-[14px] border text-[13px] font-bold transition-colors ${
                active ? 'border-green bg-active text-green' : 'border-line bg-surface text-[#b3c0cb]'
              }`}
            >
              <Icon size={20} strokeWidth={2} />
              {STATUS_LABEL[s]}
            </button>
          )
        })}
      </div>

      {suggested.length > 0 && (
        <p className="px-5 pt-4 text-xs text-mute">
          Sugestão de <b className="text-ink">{suggested.length === members.length ? 'ambos' : suggested.map((s) => memberName(members, s)).join(', ')}</b>
        </p>
      )}

      {title.overview && (
        <div className="px-5 pt-[22px]">
          <p className={`text-[15px] leading-[1.55] text-[#c9d3db] ${more ? '' : 'line-clamp-4'}`}>{title.overview}</p>
          {longText && <button onClick={() => setMore(!more)} className="mt-2 py-1.5 text-[13px] font-bold text-green">{more ? 'Ler menos' : 'Ler mais'}</button>}
        </div>
      )}

      <MyRating titleId={title.id} season={null} />
      <GroupRatings titleId={title.id} />
      {title.type === 'tv' && title.seasons ? <Seasons titleId={title.id} count={title.seasons} /> : null}
    </div>
  )
}
