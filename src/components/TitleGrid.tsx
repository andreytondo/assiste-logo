import { Link } from 'react-router-dom'
import { Check, Eye, Star } from 'lucide-react'
import Poster from './Poster'
import { useStore } from '../data/store'
import { findEntry, fmt } from '../data/stats'
import type { Title } from '../data/types'

export function TitleCard({ title }: { title: Title }) {
  const { entries, me } = useStore()
  const mine = findEntry(entries, me.id, title.id)
  return (
    <Link to={`/titulo/${title.id}`} className="press block">
      <div className="relative">
        <Poster title={title} />
        {mine?.rating != null ? (
          <span className="absolute bottom-1 left-1 flex items-center gap-0.5 rounded bg-black/70 px-1.5 py-0.5 text-[11px] font-semibold text-green backdrop-blur">
            <Star size={10} fill="currentColor" strokeWidth={0} />
            {fmt(mine.rating)}
          </span>
        ) : mine?.status === 'watched' ? (
          <span className="absolute bottom-1 left-1 rounded bg-black/70 p-1 text-green backdrop-blur"><Check size={12} /></span>
        ) : mine?.status === 'watching' ? (
          <span className="absolute bottom-1 left-1 rounded bg-black/70 p-1 text-orange backdrop-blur"><Eye size={12} /></span>
        ) : null}
      </div>
    </Link>
  )
}

export default function TitleGrid({ titles }: { titles: Title[] }) {
  return (
    <div className="grid grid-cols-3 gap-3 px-5 pb-6">
      {titles.map((t) => (
        <TitleCard key={t.id} title={t} />
      ))}
    </div>
  )
}
