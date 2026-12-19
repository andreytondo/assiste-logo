import { Film } from 'lucide-react'

/** Pôster 2:3. Sem `src`, mostra um placeholder (até ligarmos o TMDB). */
export default function Poster({ src, title, hue = 200 }: { src?: string; title?: string; hue?: number }) {
  return (
    <div
      className="relative aspect-[2/3] w-full overflow-hidden rounded-md ring-1 ring-white/10"
      style={{ background: `linear-gradient(160deg, hsl(${hue} 30% 22%), hsl(${hue + 40} 25% 12%))` }}
    >
      {src ? (
        <img src={src} alt={title} loading="lazy" className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-2 p-2 text-center text-white/50">
          <Film size={22} />
          {title && <span className="text-[11px] leading-tight">{title}</span>}
        </div>
      )}
    </div>
  )
}
