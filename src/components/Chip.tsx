import type { ButtonHTMLAttributes } from 'react'

/** Chip de filtro ("filter", 34px, ativo invertido) ou de gênero ("genre", 32px, ativo em verde). */
export default function Chip({ active, kind = 'filter', className = '', ...rest }: { active?: boolean; kind?: 'filter' | 'genre' } & ButtonHTMLAttributes<HTMLButtonElement>) {
  const base = kind === 'filter'
    ? `h-[34px] px-[15px] text-[13px] ${active ? 'border-ink bg-ink text-bg' : 'border-line text-ink'}`
    : `h-8 shrink-0 px-[13px] text-[12.5px] ${active ? 'border-green bg-raised text-green' : 'border-line text-[#b3c0cb]'}`
  return <button aria-pressed={!!active} className={`press inline-flex items-center rounded-full border font-semibold ${base} ${className}`} {...rest} />
}
