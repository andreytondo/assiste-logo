import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'active' | 'secondary' | 'outline'

const VARIANT: Record<Variant, string> = {
  primary: 'bg-green text-[#0b1410] font-bold',
  active: 'bg-raised text-green font-bold',
  secondary: 'border border-white/30 bg-bg/50 text-ink font-semibold backdrop-blur',
  outline: 'border border-line text-ink font-bold',
}

/** Botão pílula de 48px do design system. */
export default function Button({ variant = 'primary', icon, children, className = '', ...rest }: { variant?: Variant; icon?: ReactNode; children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={`press inline-flex h-12 items-center justify-center gap-2 rounded-full px-5 text-[15px] ${VARIANT[variant]} ${className}`} {...rest}>
      {icon}
      {children}
    </button>
  )
}
