import { useRef, useState } from 'react'
import { Star } from 'lucide-react'

/**
 * Estrelas arrastáveis. Valor 0–10 em passos de 0,5 (= 1/4 de estrela).
 * Toque ou arraste o dedo; o valor segue o dedo.
 */
export default function StarRating({ value, onChange, size = 40 }: { value: number | null; onChange: (v: number) => void; size?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const [pop, setPop] = useState(false)
  const release = () => {
    if (!dragging.current) return
    dragging.current = false
    setPop(true)
    setTimeout(() => setPop(false), 280)
  }

  const calc = (clientX: number) => {
    const r = ref.current!.getBoundingClientRect()
    const x = Math.min(Math.max(clientX - r.left, 0), r.width)
    return Math.max(0.5, Math.round((x / r.width) * 20) / 2)
  }

  const row = (cls: string) => (
    <div className="flex" style={{ width: size * 5 }}>
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="flex items-center justify-center" style={{ width: size, height: size }}>
          <Star size={size * 0.9} className={cls} fill="currentColor" strokeWidth={0} />
        </div>
      ))}
    </div>
  )

  return (
    <div
      ref={ref}
      role="slider"
      aria-valuemin={0}
      aria-valuemax={10}
      aria-valuenow={value ?? 0}
      className="relative touch-none select-none"
      style={{ width: size * 5, height: size, transform: pop ? 'scale(1.06)' : 'scale(1)', transformOrigin: 'left center', transition: 'transform .28s cubic-bezier(.3,1.7,.5,1)' }}
      onPointerDown={(e) => {
        dragging.current = true
        e.currentTarget.setPointerCapture(e.pointerId)
        onChange(calc(e.clientX))
      }}
      onPointerMove={(e) => dragging.current && onChange(calc(e.clientX))}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <div className="absolute inset-0">{row('text-track')}</div>
      <div className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${((value ?? 0) / 10) * 100}%` }}>
        {row('text-green')}
      </div>
    </div>
  )
}
