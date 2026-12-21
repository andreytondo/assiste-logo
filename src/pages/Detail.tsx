import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Bookmark, Check, ChevronLeft, Eye, X } from 'lucide-react'
import Poster from '../components/Poster'
import Stars from '../components/Stars'
import StarRating from '../components/StarRating'
import Avatar from '../components/Avatar'
import Section from '../components/Section'
import { useStore } from '../data/store'
import { average, findEntry, fmt, memberName } from '../data/stats'
import { STATUS_LABEL, type Status } from '../data/types'
import { backdrop } from '../data/tmdb'
import { parseTitleId, titleDetail } from '../data/tmdbApi'

const STATUS_ICON = { want: Bookmark, watching: Eye, watched: Check } as const

/** Nota minha (arrastável) + nota de cada pessoa do grupo + média. */
function RatingBlock({ titleId, season }: { titleId: string; season: number | null }) {
  const { me, members, entries, setRating } = useStore()
  const mine = findEntry(entries, me.id, titleId, season)?.rating ?? null
  const avg = average(entries, titleId, season)
  const others = members.filter((m) => m.id !== me.id)

  return (
    <div className="rounded-2xl bg-surface p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-widest text-mute">Sua nota</p>
          <p className="text-3xl font-bold tabular-nums">{mine != null ? fmt(mine) : '—'}</p>
        </div>
        {mine != null && (
          <button onClick={() => setRating(titleId, season, null)} className="press flex items-center gap-1 rounded-full bg-raised px-3 py-1.5 text-xs text-mute">
            <X size={12} /> Limpar
          </button>
        )}
      </div>
      <div className="mt-3 flex justify-center">
        <StarRating value={mine} onChange={(v) => setRating(titleId, season, v)} size={Math.min(56, Math.floor((window.innerWidth - 80) / 5))} />
      </div>
      <p className="mt-1 text-center text-[11px] text-mute">Toque ou arraste nas estrelas</p>

      <ul className="mt-4 divide-y divide-line border-t border-line">
        {others.map((m) => {
          const r = findEntry(entries, m.id, titleId, season)?.rating
          return (
            <li key={m.id} className="flex items-center gap-3 py-2.5">
              <Avatar member={m} />
              <span className="flex-1 text-sm">{m.name}</span>
              {r != null ? (
                <>
                  <Stars value={r} size={13} />
                  <span className="w-9 text-right text-sm font-semibold tabular-nums">{fmt(r)}</span>
                </>
              ) : (
                <span className="text-sm text-mute">ainda não avaliou</span>
              )}
            </li>
          )
        })}
        <li className="flex items-center justify-between pt-3">
          <span className="text-xs uppercase tracking-widest text-mute">Média do grupo</span>
          <span className="text-xl font-bold tabular-nums text-green">{avg != null ? fmt(avg) : '—'}</span>
        </li>
      </ul>
    </div>
  )
}

export default function Detail() {
  const { id } = useParams()
  const nav = useNavigate()
  const { titles, entries, me, members, setStatus, mock, remember } = useStore()
  const [openSeason, setOpenSeason] = useState<number | null>(null)
  const [missing, setMissing] = useState(false)

  const title = titles.find((t) => t.id === id)
  const needsDetail = !mock && !!id && (!title || (title.type === 'tv' && !title.seasons))

  // Abriu direto pelo link, ou veio de uma lista sem nº de temporadas: completa pelo TMDB
  useEffect(() => {
    if (!needsDetail || !id) return
    const { type, tmdbId } = parseTitleId(id)
    if ((type !== 'movie' && type !== 'tv') || !tmdbId) { setMissing(true); return }
    titleDetail(type, tmdbId).then((t) => remember([t])).catch(() => setMissing(true))
  }, [needsDetail, id, remember])

  if (!title) return <p className="p-8 text-center text-mute">{missing || mock ? 'Título não encontrado.' : 'Carregando…'}</p>

  const mine = findEntry(entries, me.id, title.id)
  const suggested = mine?.suggestedBy ?? entries.find((e) => e.titleId === title.id && e.season === null)?.suggestedBy ?? []

  return (
    <div className="pb-10">
      <div className="relative">
        <div className="h-56 w-full overflow-hidden" style={{ background: `linear-gradient(180deg, hsl(${(title.tmdbId * 47) % 360} 35% 26%), #14181c)` }}>
          {title.backdropPath && <img src={backdrop(title.backdropPath)} alt="" className="h-full w-full object-cover opacity-70" />}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/30 to-transparent" />
        <button
          onClick={() => nav(-1)}
          className="safe-top press absolute left-3 top-3 mt-1 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 backdrop-blur"
          aria-label="Voltar"
        >
          <ChevronLeft size={22} />
        </button>
        <div className="absolute -bottom-14 left-5 w-28 shadow-xl shadow-black/60">
          <Poster title={title} />
        </div>
      </div>

      <div className="px-5 pt-16">
        <h1 className="text-2xl font-bold leading-tight">{title.title}</h1>
        <p className="mt-1 text-sm text-mute">
          {title.year} · {title.type === 'movie' ? 'Filme' : `Série · ${title.seasons} temporada${title.seasons === 1 ? '' : 's'}`}
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {title.genres.map((g) => (
            <span key={g} className="rounded-full bg-raised px-2.5 py-0.5 text-xs text-mute">{g}</span>
          ))}
        </div>
        {suggested.length > 0 && (
          <p className="mt-3 text-xs text-mute">
            Sugestão de <b className="text-ink">{suggested.length === members.length ? 'ambos' : suggested.map((s) => memberName(members, s)).join(', ')}</b>
          </p>
        )}
        {title.overview && <p className="mt-3 text-[15px] leading-relaxed text-ink/90">{title.overview}</p>}

        <div className="mt-5 grid grid-cols-3 gap-2">
          {(Object.keys(STATUS_LABEL) as Status[]).map((s) => {
            const Icon = STATUS_ICON[s]
            const active = mine?.status === s
            return (
              <button
                key={s}
                onClick={() => setStatus(title.id, active ? null : s)}
                className={`press flex flex-col items-center gap-1 rounded-xl py-3 text-xs font-medium ${
                  active ? 'bg-green text-bg' : 'bg-surface text-mute ring-1 ring-line'
                }`}
              >
                <Icon size={20} />
                {STATUS_LABEL[s]}
              </button>
            )
          })}
        </div>
      </div>

      <Section title={title.type === 'tv' ? 'Avaliação geral' : 'Avaliação'}>
        <div className="px-5"><RatingBlock titleId={title.id} season={null} /></div>
      </Section>

      {title.type === 'tv' && title.seasons && (
        <Section title="Por temporada">
          <ul className="mx-5 divide-y divide-line overflow-hidden rounded-2xl bg-surface">
            {Array.from({ length: title.seasons }, (_, i) => i + 1).map((n) => {
              const avg = average(entries, title.id, n)
              const myR = findEntry(entries, me.id, title.id, n)?.rating
              const open = openSeason === n
              return (
                <li key={n}>
                  <button onClick={() => setOpenSeason(open ? null : n)} className="press flex w-full items-center gap-3 px-4 py-3 text-left">
                    <span className="flex-1 text-sm font-medium">Temporada {n}</span>
                    {myR != null && <span className="text-xs text-mute">você {fmt(myR)}</span>}
                    <span className="w-10 text-right text-sm font-semibold tabular-nums text-green">{avg != null ? fmt(avg) : '—'}</span>
                  </button>
                  {open && <div className="border-t border-line bg-bg/40 p-3"><RatingBlock titleId={title.id} season={n} /></div>}
                </li>
              )
            })}
          </ul>
        </Section>
      )}
    </div>
  )
}
