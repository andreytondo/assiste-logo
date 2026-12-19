import { useState } from 'react'
import { useAuth } from '../auth/AuthProvider'

const input = 'w-full rounded-xl bg-surface px-4 py-3 text-ink ring-1 ring-line placeholder:text-mute focus:outline-none focus:ring-green'

export default function Onboarding() {
  const { profile, createGroup, joinGroup, signOut } = useAuth()
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const run = async (fn: () => Promise<string | null>) => {
    setBusy(true); setMsg(null); setMsg(await fn()); setBusy(false)
  }

  return (
    <div className="safe-top safe-bottom mx-auto flex h-full max-w-sm flex-col justify-center gap-8 px-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Oi{profile ? `, ${profile.name}` : ''}!</h1>
        <p className="mt-1 text-mute">Falta só escolher o grupo com quem você vai dividir as notas.</p>
      </div>
      {msg && <p className="rounded-lg bg-raised px-3 py-2 text-sm text-orange">{msg}</p>}

      <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); run(() => joinGroup(code)) }}>
        <h2 className="text-xs font-semibold uppercase tracking-widest text-mute">Tenho um código de convite</h2>
        <input className={`${input} uppercase tracking-widest`} placeholder="CÓDIGO" value={code} onChange={(e) => setCode(e.target.value)} autoCapitalize="characters" required />
        <button disabled={busy} className="press w-full rounded-xl bg-green py-3 font-semibold text-bg disabled:opacity-60">{busy ? 'Aguarde…' : 'Entrar no grupo'}</button>
      </form>

      <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); run(() => createGroup(name.trim())) }}>
        <h2 className="text-xs font-semibold uppercase tracking-widest text-mute">Ou criar um grupo novo</h2>
        <input className={input} placeholder="Nome do grupo (ex.: Cinema dos Gays)" value={name} onChange={(e) => setName(e.target.value)} required />
        <button disabled={busy} className="press w-full rounded-xl bg-surface py-3 font-semibold ring-1 ring-line disabled:opacity-60">{busy ? 'Aguarde…' : 'Criar grupo'}</button>
      </form>

      <button onClick={signOut} className="text-sm text-mute">Sair</button>
    </div>
  )
}
