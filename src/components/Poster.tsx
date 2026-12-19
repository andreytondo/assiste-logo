import { Film } from 'lucide-react'
import { poster } from '../data/tmdb'
import type { Title } from '../data/types'

/** Pôster 2:3. Sem imagem do TMDB, mostra um placeholder colorido com o título. */
export default function Poster({ title, className = '', bare = false }: { title: Pick<Title, 'title' | 'tmdbId' | 'posterPath'>; className?: string; bare?: boolean }) {
  const src = poster(title.posterPath)
  const hue = (title.tmdbId * 47) % 360
  return (
    <div
      className={`relative aspect-[2/3] w-full overflow-hidden rounded-md ring-1 ring-white/10 ${className}`}
      style={{ background: `linear-gradient(160deg, hsl(${hue} 32% 24%), hsl(${(hue + 40) % 360} 28% 11%))` }}
    >
      {src ? (
        <img src={src} alt={title.title} loading="lazy" className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-1.5 p-2 text-center text-white/60">
          <Film size={18} />
          {!bare && <span className="line-clamp-4 text-[11px] font-medium leading-tight">{title.title}</span>}
        </div>
      )}
    </div>
  )
}
