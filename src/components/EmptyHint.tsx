import type { ReactNode } from 'react'

/** Aviso simples e discreto para listas curtas dentro de uma tela. */
export default function EmptyHint({ children }: { children: ReactNode }) {
  return <p className="mx-5 rounded-[14px] bg-surface p-5 text-sm leading-snug text-mute">{children}</p>
}
