import { Star } from 'lucide-react'

/** Mostra nota 0–10 como 5 estrelas (aceita frações, ex.: 8,5 → 4,25★). */
export default function Stars({ value, size = 14 }: { value: number; size?: number }) {
  const stars = value / 2
  return (
    <span className="inline-flex gap-0.5" aria-label={`${value.toString().replace('.', ',')} de 10`}>
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, stars - i))
        return (
          <span key={i} className="relative inline-block" style={{ width: size, height: size }}>
            <Star size={size} className="absolute inset-0 text-track" fill="currentColor" strokeWidth={0} />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star size={size} className="text-green" fill="currentColor" strokeWidth={0} />
            </span>
          </span>
        )
      })}
    </span>
  )
}
