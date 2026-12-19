import type { ReactNode } from 'react'

export default function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="px-5 pb-2 text-xs font-semibold uppercase tracking-widest text-mute">{title}</h2>
      {children}
    </section>
  )
}
