import type { ReactNode } from 'react'

export default function PageHeader({ title, subtitle, right }: { title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <header className="safe-top sticky top-0 z-10 bg-bg/80 backdrop-blur-xl">
      <div className="flex items-end justify-between px-5 pb-3 pt-4">
        <div>
          <h1 className="text-[34px] font-extrabold leading-tight tracking-[-0.035em]">{title}</h1>
          {subtitle && <p className="text-sm text-mute">{subtitle}</p>}
        </div>
        {right}
      </div>
    </header>
  )
}
