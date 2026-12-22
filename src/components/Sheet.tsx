import type { ReactNode } from 'react'

/** Folha inferior de confirmação, com fundo escurecido. */
export default function Sheet({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50">
      <button aria-label="Fechar" onClick={onClose} className="absolute inset-0 h-full w-full bg-black/60" />
      <div className="page-in absolute inset-x-0 bottom-0 mx-auto max-w-xl rounded-t-[26px] border-t border-line bg-surface px-5 pt-3" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 28px)' }}>
        <div className="mx-auto mb-[22px] h-[5px] w-[38px] rounded-full bg-[#3a4753]" />
        {children}
      </div>
    </div>
  )
}
