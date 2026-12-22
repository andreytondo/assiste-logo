import { Link } from 'react-router-dom'
import { Check, Star } from 'lucide-react'
import Poster from './Poster'
import { useStore } from '../data/store'
import { findEntry, fmt } from '../data/stats'
import type { Title } from '../data/types'

export const subOf = (t: Pick<Title, 'year' | 'type'>) => `${t.year} · ${t.type === 'tv' ? 'Série' : 'Filme'}`

/** Selo de nota: estrela verde + nota, sobre o pôster. */
export function RatingBadge({ value }: { value: number }) {
  return (
    <span className="absolute bottom-1.5 left-1.5 flex h-[22px] items-center gap-[3px] rounded-full bg-[rgba(14,18,22,.82)] pl-[5px] pr-[7px] text-xs font-bold text-ink backdrop-blur">
      <Star size={12} className="text-green" fill="currentColor" strokeWidth={0} />
      {fmt(value)}
    </span>
  )
}

/** Marca de "na sua lista", canto superior direito do pôster. */
export function InListMark() {
  return (
    <span className="absolute right-1.5 top-1.5 flex h-[22px] w-[22px] items-center justify-center rounded-full bg-green text-[#0b1410]">
      <Check size={13} strokeWidth={3} />
    </span>
  )
}

export function TitleCard({ title, inList = true, className = '' }: { title: Title; inList?: boolean; className?: string }) {
  const { entries, me } = useStore()
  const mine = findEntry(entries, me.id, title.id)
  return (
    <Link to={`/titulo/${title.id}`} className={`press block min-w-0 ${className}`}>
      <div className="relative">
        <Poster title={title} />
        {inList && mine && <InListMark />}
        {mine?.rating != null && <RatingBadge value={mine.rating} />}
      </div>
      <p className="mt-2 truncate text-[13px] font-semibold">{title.title}</p>
      <p className="mt-0.5 text-xs text-mute">{subOf(title)}</p>
    </Link>
  )
}

export default function TitleGrid({ titles, inList = true }: { titles: Title[]; inList?: boolean }) {
  return (
    <div className="grid grid-cols-3 gap-x-3 gap-y-3.5 px-5 pb-6">
      {titles.map((t) => (
        <TitleCard key={t.id} title={t} inList={inList} />
      ))}
    </div>
  )
}
