import type { ReactNode } from 'react'

export default function Section({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="mt-7">
      <div className="flex items-baseline justify-between px-5 pb-3">
        <h2 className="text-[19px] font-bold tracking-[-0.02em]">{title}</h2>
        {aside && <span className="text-xs text-mute">{aside}</span>}
      </div>
      {children}
    </section>
  )
}
