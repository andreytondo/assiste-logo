import type { ReactNode } from 'react'

/** Estado vazio/erro de tela cheia: ícone em círculo, título, texto e uma ação. */
export default function EmptyState({ icon, title, children, action, tone = 'mute' }: { icon: ReactNode; title: string; children?: ReactNode; action?: ReactNode; tone?: 'mute' | 'orange' }) {
  return (
    <div className="flex flex-col items-center px-8 pt-16 text-center">
      <div className={`mb-5 flex h-[72px] w-[72px] items-center justify-center rounded-full bg-surface ${tone === 'orange' ? 'text-orange' : 'text-[#5b6b78]'}`}>{icon}</div>
      <h2 className="text-[19px] font-bold tracking-[-0.02em]">{title}</h2>
      {children && <p className="mt-2 text-sm leading-normal text-mute">{children}</p>}
      {action && <div className="mt-[22px]">{action}</div>}
    </div>
  )
}
